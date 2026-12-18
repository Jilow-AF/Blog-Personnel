import { useState, useEffect } from "react";





function GestionAmis() {
  const [username, setUsername] = useState("");
  const [amis, setAmis] = useState([]);
  const [message, setMessage] = useState("");

  async function chargerAmis() {
    try {
      const response = await fetch("http://localhost:5000/amis", {
        credentials: "include",
      });

      if (response.ok) {
        const resultat = await response.json();
        setAmis(resultat);
      }
    } catch (erreur) {
      console.log("Erreur lors du chargement des amis :", erreur);
    }
  }

  useEffect(() => {
    chargerAmis();
  }, []);

  async function rechercherEtAjouterAmi(e) {
    e.preventDefault();
    setMessage("");

    try {
      const recherche = await fetch(
        `http://localhost:5000/utilisateurs/rechercher?username=${encodeURIComponent(username)}`,
        { credentials: "include" },
      );

      const utilisateur = await recherche.json();

      if (!recherche.ok) {
        setMessage(utilisateur.message);
        return;
      }

      const response = await fetch("http://localhost:5000/amis", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ami_id: utilisateur.id,
        }),
      });

      const resultat = await response.json();
      setMessage(resultat.message);

      if (response.ok) {
        setUsername("");
        chargerAmis();
      }
    } catch (erreur) {
      console.log("Erreur :", erreur);
      setMessage("Impossible de contacter le serveur.");
    }
  }

  return (
    <div className="card shadow-sm mt-4">
      <div className="card-body">
        <h3>Mes amis</h3>

        <form onSubmit={rechercherEtAjouterAmi}>
          <input
            type="text"
            className="form-control mb-2"
            placeholder="Rechercher par username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <button type="submit" className="btn btn-primary">
            Ajouter un ami
          </button>
        </form>

        {message && <p className="mt-2">{message}</p>}

        <hr />

        {amis.length === 0 ? (
          <p>Vous n'avez pas encore d'amis.</p>
        ) : (
          amis.map((ami) => (
            <div key={ami.id} className="border rounded p-2 mb-2">
              <strong>{ami.nom_complet}</strong>
              <p className="mb-0">@{ami.username}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default GestionAmis;
