from models.user import User
from extensions import db
from werkzeug.security import generate_password_hash, check_password_hash


def inscrire_utilisateur(nom_complet, username, password):

    utilisateur_existant = User.query.filter_by(username=username).first()

    if utilisateur_existant:
        return False, "Ce nom d'utilisateur existe dèjà"


    password_hash = generate_password_hash(password)

    nouvel_utilisateur = User(
        nom_complet = nom_complet,
        username = username,
        password = password_hash
    )

    db.session.add(nouvel_utilisateur)
    db.session.commit()

    return True, "Inscription réussi"


def connecter_utilisateur(username, password):
    utilisateur = User.query.filter_by(username=username).first()

    if not utilisateur:
        return False, "Nom d'utilisateur ou mot de passe incorrect"

    if not check_password_hash(utilisateur.password, password):
        return False, "Nom d'utilisateur ou mot de passe incorrect"

    return True, "Connexion réussi"
