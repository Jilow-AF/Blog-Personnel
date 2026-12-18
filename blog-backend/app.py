from flask import Flask, request, jsonify, session
from flask_cors import CORS
from services.auth_service import inscrire_utilisateur, connecter_utilisateur
from config import Config
from models.user import User
from extensions import db
from models.article import Article
from models.amitie import Amitie






app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:5173"}},
     supports_credentials=True
     )

app.config.from_object(Config)
db.init_app(app)

@app.route("/")
def accueil():
    return "Bienvenu sur notre blog !"


##Resigter
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    if not data or not isinstance(data, dict):
        return jsonify({"message": "Données invalide"}), 400

    if not all(data.get(champ) for champ in ["nom_complet", "username", "password"]):
        return jsonify({"message": "Tous les champs sont obligatoire"}), 400

    nom_complet = data.get("nom_complet")
    username = data.get("username")
    password = data.get("password")

    succes, message = inscrire_utilisateur(
        nom_complet, username, password
    )

    if succes:
        return jsonify({"message": message}), 201

    return jsonify({"message": message}), 409


#Login
@app.route("/login", methods = ["POST"])
def login():
    data = request.get_json()

    if not data or not isinstance(data, dict):
        return jsonify({"message": "Données invalide"}), 400
    
    if not all(data.get(champ) for champ in ["username", "password"]):
        return jsonify({"message": "Tous les champs sont obligatoire"}), 400

    username = data.get("username")
    password = data.get("password")

    succes, message = connecter_utilisateur(
        username, password
    )

    if succes:
        utilisateur = User.query.filter_by(username=username).first()
        
        session.clear()
        session["user_id"]=utilisateur.id
    
        return jsonify({"message": message}), 200

    return  jsonify({"message": message}), 401


##Utilisateur Connecte
@app.route("/me", methods= ["GET"])
def utilisateur_connecter():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"message": "Utilisateur non connecté"}), 401

    utilisateur = db.session.get(User, user_id)

    if not utilisateur:
        session.clear()
        return jsonify({"message": "Utilisateur introuvable"}), 404

    return jsonify({
        "id": utilisateur.id,
        "nom_complet": utilisateur.nom_complet,
        "username": utilisateur.username
    }), 200


#Article
@app.route("/articles", methods = ["POST"])
def creer_article():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"message": "Vous devez être connecté"}), 401

    data = request.get_json()

    if not data or not isinstance(data, dict):
        return jsonify({"message": "Données invalide"}), 400

    if not all(data.get(champ) for champ in ["titre", "contenu", "visibilite"]):
        return jsonify({"message": "Tous les champs sont obligatoire"}), 400

    if data.get("visibilite") not in ["public", "prive"]:
        return jsonify({"message": "Visibilité invalide"}), 400


    nouvel_article = Article(
        titre = data.get("titre"),
        contenu = data.get("contenu"),
        visibilite = data.get("visibilite"),
        auteur_id = user_id
    )

    db.session.add(nouvel_article)
    db.session.commit()

    return jsonify({"message": "Article créée avec succés",
                   "id": nouvel_article.id
                   }), 201


# Afficher les articles de l'utilisateur et de ses amis
@app.route("/articles", methods=["GET"])
def afficher_articles():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"message": "Vous devez être connecté"}), 401

    # Récupérer les identifiants des amis de l'utilisateur connecté
    relations = Amitie.query.filter_by(
        utilisateur_id=user_id
    ).all()

    amis_ids = [relation.ami_id for relation in relations]

    # Récupérer les articles personnels et les articles publics des amis
    articles = Article.query.filter(
        db.or_(
            Article.auteur_id == user_id,
            db.and_(
                Article.auteur_id.in_(amis_ids),
                Article.visibilite == "public"
            )
        )
    ).all()

    resultat = []

    for article in articles:
        auteur = db.session.get(User, article.auteur_id)
        resultat.append({
            "id": article.id,
            "titre": article.titre,
            "contenu": article.contenu,
            "visibilite": article.visibilite,
            "date_creation": article.date_creation.isoformat(),
            "auteur_id": article.auteur_id,
            "auteur_nom": auteur.nom_complet,
            "auteur_username": auteur.username
        })

    return jsonify(resultat), 200


# Supprimer un article
@app.route("/articles/<int:article_id>", methods=["DELETE"])
def supprimer_article(article_id):

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Vous devez être connecté"
        }), 401

    article = db.session.get(Article, article_id)

    if not article:
        return jsonify({
            "message": "Article introuvable"
        }), 404

    if article.auteur_id != user_id:
        return jsonify({
            "message": "Vous n'avez pas le droit de supprimer cet article"
        }), 403

    db.session.delete(article)
    db.session.commit()

    return jsonify({
        "message": "Article supprimé avec succès"
    }), 200


# Modifier un article
@app.route("/articles/<int:article_id>", methods=["PUT"])
def modifier_article(article_id):

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Vous devez être connecté"
        }), 401

    article = db.session.get(Article, article_id)

    if not article:
        return jsonify({
            "message": "Article introuvable"
        }), 404

    if article.auteur_id != user_id:
        return jsonify({
            "message": "Vous n'avez pas le droit de modifier cet article"
        }), 403

    donnees = request.get_json()

    if not donnees:
        return jsonify({
            "message": "Aucune donnée reçue"
        }), 400

    titre = donnees.get("titre")
    contenu = donnees.get("contenu")
    visibilite = donnees.get("visibilite")

    if not titre or not contenu or not visibilite:
        return jsonify({
            "message": "Tous les champs sont obligatoires"
        }), 400

    if visibilite not in ["public", "prive"]:
        return jsonify({
            "message": "Visibilité invalide"
        }), 400

    article.titre = titre
    article.contenu = contenu
    article.visibilite = visibilite

    db.session.commit()

    return jsonify({
        "message": "Article modifié avec succès"
    }), 200




# Rechercher un utilisateur par username
@app.route("/utilisateurs/rechercher", methods=["GET"])
def rechercher_utilisateur():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Vous devez être connecté"
        }), 401

    username = request.args.get("username", "").strip()

    if not username:
        return jsonify({
            "message": "Veuillez saisir un nom d'utilisateur"
        }), 400

    utilisateur = User.query.filter_by(
        username=username
    ).first()

    if not utilisateur:
        return jsonify({
            "message": "Aucun utilisateur trouvé"
        }), 404

    if utilisateur.id == user_id:
        return jsonify({
            "message": "Vous ne pouvez pas vous rechercher vous-même"
        }), 400

    return jsonify({
        "id": utilisateur.id,
        "nom_complet": utilisateur.nom_complet,
        "username": utilisateur.username
    }), 200

    


# Ajouter un ami
@app.route("/amis", methods=["POST"])
def ajouter_ami():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Vous devez être connecté"
        }), 401

    donnees = request.get_json()

    if not donnees or not donnees.get("ami_id"):
        return jsonify({
            "message": "Identifiant de l'ami manquant"
        }), 400

    ami_id = donnees.get("ami_id")

    ami = db.session.get(User, ami_id)

    if not ami:
        return jsonify({
            "message": "Utilisateur introuvable"
        }), 404

    if ami_id == user_id:
        return jsonify({
            "message": "Vous ne pouvez pas vous ajouter vous-même"
        }), 400

    relation = Amitie.query.filter_by(
        utilisateur_id=user_id,
        ami_id=ami_id
    ).first()

    if relation:
        return jsonify({
            "message": "Cet utilisateur est déjà votre ami"
        }), 409

    nouvelle_amitie = Amitie(
        utilisateur_id=user_id,
        ami_id=ami_id
    )

    db.session.add(nouvelle_amitie)
    db.session.commit()

    return jsonify({
        "message": "Ami ajouté avec succès"
    }), 201
    
    
# Liste d'amis  
@app.route("/amis", methods=["GET"])
def afficher_amis():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Vous devez être connecté"
        }), 401

    relations = Amitie.query.filter_by(
        utilisateur_id=user_id
    ).all()

    resultat = []

    for relation in relations:
        ami = db.session.get(User, relation.ami_id)

        if ami:
            resultat.append({
                "id": ami.id,
                "nom_complet": ami.nom_complet,
                "username": ami.username
            })

    return jsonify(resultat), 200


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    
    return jsonify({
        "message": "Déconnexion réussi"
    }), 200





if __name__ == "__main__":
    with app.app_context():
        try:
            db.engine.connect()
            print("Connexion a mysql reussi")
        except Exception as e:
            print("Erreur de connexion :", e)
    # print(app.url_map)
    app.run(debug=True)