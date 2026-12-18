import { Link } from "react-router-dom";

function Home() {
    return (
        <div className="container text-center py-5">
            <h1 className="mb-4">Bienvenue sur Blog Personnel</h1>

            <p className="lead mb-4">
                Partagez vos idées, publiez vos articles
                et échangez avec vos amis.
            </p>

            <div className="d-flex justify-content-center gap-3">
                <Link to="/login" className="btn btn-primary">
                    Se connecter
                </Link>

                <Link to="/register" className="btn btn-success">
                    S'inscrire
                </Link>
            </div>
        </div>
    );
}

export default Home;