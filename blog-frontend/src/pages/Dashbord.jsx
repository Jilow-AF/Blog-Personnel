import { useState, useEffect } from "react";
import FormulaireArticle from "../components/FormulaireArticle";
import GestionAmis from "../components/GestionAmis";

function Dashboard() {
  const [utilisateur, setUtilisateur] = useState(null);
  const [articles, setArticles] = useState([]);
  const [articleEnEdition, setArticleEnEdition] = useState(null);
  const [amisOuverts, setAmisOuverts] = useState(true);

  async function deconnecter() {
    try {
      const response = await fetch("http://localhost:5000/logout", {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        window.location.href = "/login";
      }
    } catch (erreur) {
      console.log("Erreur lors de la déconnexion :", erreur);
    }
  }

  async function chargerArticles() {
    try {
      const response = await fetch("http://localhost:5000/articles", {
        credentials: "include",
      });

      if (response.ok) {
        const resultat = await response.json();
        setArticles(resultat);
      }
    } catch (erreur) {
      console.log("Erreur lors du chargement des articles :", erreur);
    }
  }

  useEffect(() => {
    async function chargerUtilisateur() {
      try {
        const response = await fetch("http://localhost:5000/me", {
          credentials: "include",
        });

        if (response.ok) {
          const resultat = await response.json();
          setUtilisateur(resultat);
        }
      } catch (erreur) {
        console.log("Erreur de connexion au serveur :", erreur);
      }
    }

    chargerUtilisateur();
    chargerArticles();
  }, []);

  async function supprimerArticle(articleId) {
    const confirmation = window.confirm(
      "Voulez-vous vraiment supprimer cet article ?",
    );

    if (!confirmation) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/articles/${articleId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const resultat = await response.json();

      if (response.ok) {
        alert("Article supprimé avec succès !");
        chargerArticles();
      } else {
        alert(resultat.message);
      }
    } catch (erreur) {
      console.log("Erreur lors de la suppression :", erreur);
    }
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <button
          className="btn btn-outline-primary"
          onClick={() => setAmisOuverts(!amisOuverts)}
        >
          ☰ {amisOuverts ? "Masquer mes amis" : "Afficher mes amis"}
        </button>
        <button className="btn btn-danger" 
        onClick={deconnecter}>
          Deconnexion
        </button>
      </div>

      <div className="row">
        {amisOuverts && (
          <div className="col-md-3 mb-4">
            <GestionAmis />
          </div>
        )}

        <div className={amisOuverts ? "col-md-9" : "col-12"}>
          <h1 className="text-center mt-4">Tableau de bord</h1>

          {utilisateur && (
            <p className="text-center">Bienvenue {utilisateur.nom_complet} !</p>
          )}

          <FormulaireArticle
            onArticleAjoute={chargerArticles}
            articleAmodifier={articleEnEdition}
            onAnnuler={() => setArticleEnEdition(null)}
          />

          <h2 className="mt-4 mb-3">Mes articles</h2>

          {articles.length === 0 ? (
            <p>Aucun article pour le moment.</p>
          ) : (
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {articles.map((article) => (
                <div className="col" key={article.id}>
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">{article.titre}</h5>
                      <p className="text-muted small mb-2">
                        Publié par : <strong>{article.auteur_nom}</strong>
                        (@{article.auteur_username})
                      </p>
                      <p className="card-text">{article.contenu}</p>

                      <div className="d-flex align-items-center gap-2 mt-3">
                        <span className="badge bg-primary">
                          {article.visibilite}
                        </span>
                      </div>
                      {article.auteur_id === utilisateur?.id && (
                        <>
                          <button
                            className="btn btn-danger btn-sm mt-3"
                            onClick={() => supprimerArticle(article.id)}
                          >
                            Supprimer
                          </button>

                          <button
                            className="btn btn-warning btn-sm mt-3 ms-2"
                            onClick={() => setArticleEnEdition(article)}
                          >
                            Modifier
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
