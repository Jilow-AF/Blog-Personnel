import { useState, useEffect } from "react";







function FormulaireArticle({ onArticleAjoute, articleAmodifier, onAnnuler }) {
  const [titre, setTitre] = useState("");
  const [contenu, setContenu] = useState("");
  const [visibilite, setVisibilite] = useState("public");

  // Charger les informations de l'article sélectionné
  useEffect(() => {
    if (articleAmodifier) {
      setTitre(articleAmodifier.titre);
      setContenu(articleAmodifier.contenu);
      setVisibilite(articleAmodifier.visibilite);
    } else {
      setTitre("");
      setContenu("");
      setVisibilite("public");
    }
  }, [articleAmodifier]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!titre.trim() || !contenu.trim()) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    const modeModification = articleAmodifier !== null;

    const url = modeModification
      ? `http://localhost:5000/articles/${articleAmodifier.id}`
      : "http://localhost:5000/articles";

    try {
      const response = await fetch(url, {
        method: modeModification ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          titre: titre,
          contenu: contenu,
          visibilite: visibilite,
        }),
      });

      const resultat = await response.json();

      if (response.ok) {
        alert(
          modeModification
            ? "Article modifié avec succès !"
            : "Article publié avec succès !",
        );

        setTitre("");
        setContenu("");
        setVisibilite("public");

        onArticleAjoute();

        if (modeModification) {
          onAnnuler();
        }
      } else {
        alert(resultat.message);
      }
    } catch (erreur) {
      console.log("Erreur lors de l'enregistrement :", erreur);
    }
  }

  return (
    <div className="container mt-4">
      <div className="card shadow-sm">
        <div className="card-body">
          <h3 className="mb-3">
            {articleAmodifier ? "Modifier un article" : "Créer un article"}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Titre</label>

              <input
                type="text"
                className="form-control"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Titre de votre article"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Contenu</label>

              <textarea
                className="form-control"
                rows="5"
                value={contenu}
                onChange={(e) => setContenu(e.target.value)}
                placeholder="Écrivez votre article..."
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Visibilité</label>

              <select
                className="form-select"
                value={visibilite}
                onChange={(e) => setVisibilite(e.target.value)}
              >
                <option value="public">Public</option>
                <option value="prive">Privé</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              {articleAmodifier
                ? "Enregistrer les modifications"
                : "Publier l'article"}
            </button>

            {articleAmodifier && (
              <button
                type="button"
                className="btn btn-secondary ms-2"
                onClick={onAnnuler}
              >
                Annuler
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default FormulaireArticle;
