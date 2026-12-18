import { useState } from 'react'
import { useNavigate } from 'react-router-dom'











function Register() {
    const navigate = useNavigate();
    const [nomComplet, setNomComplet] = useState("")
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [message, setMessage] = useState("")


    async function handleSubmit(e){
        e.preventDefault();

        setMessage("");

        try{
            const reponse = await fetch("http://localhost:5000/register", {
                method: "POST",
                headers:{
                    "Content-type": "application/json"
                },
                body: JSON.stringify({
                    nom_complet: nomComplet,
                    username: username,
                    password: password
                })
            });

            const resultat = await reponse.json();

            if (reponse.ok) {
                navigate("/login", {
                    state: {message: resultat.message}
                });
            } else {
                setMessage(resultat.message)
            }
        } catch (erreur){
            setMessage("Impossible de contacter le serveur")
        }

   
    }




  return (
    <div className='container mt-5 mx-auto' style={{maxWidth: "500px"}}>
        <div className='card shadow rounded-3 p-4'>

             <h1 className="text-center">Créer un compte</h1>
             {message && <p className='text-center'>{message}</p>}

      <form onSubmit={handleSubmit}>
        <div className='mb-3'>
            <label htmlFor="nomComplet" className='form-label'>
                Nom Complet
            </label>
            <input
               type="text"
               id='nomComplet'
               className='form-control'
               value={nomComplet}
               onChange={(e) => setNomComplet(e.target.value)}
               placeholder='Entrez votre nom complet'
               required
            />
        </div>

        <div className='mb-3'>
            <label htmlFor="username" className='form-label'>
                Nom d'utilisateur
            </label>
            <input
               type="text"
               id='username'
               className='form-control'
               value={username}
               onChange={(e) => setUsername(e.target.value)}
               placeholder="Choisissez nom d'utilisateur "
               required
            />
        </div>

        <div className='mb-3'>
            <label htmlFor="password" className='form-label'>
                Mot de passe
            </label>
            <input
               type="password"
               id='password'
               className='form-control'
               value={password}
               onChange={(e) => setPassword(e.target.value)}
               placeholder='Entrez votre mot de passe'
               required
            />
        </div>
         <div className='text-center'>
             <button type='submit' className='btn btn-primary w-100'>S'inscrire</button>
         </div>
      </form>
        </div>
    </div>
  )
}

export default Register
