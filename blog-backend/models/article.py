from extensions import db
from datetime import datetime

class Article(db.Model):
    __tablename__ = "articles"

    id = db.Column(db.Integer, primary_key=True)
    titre = db.Column(db.String(150), nullable=False)
    contenu = db.Column(db.Text, nullable=False)
    visibilite = db.Column(
        db.Enum("public", "prive"),
        nullable=False,
        default="prive"  
    ) 
    auteur_id = db.Column(db.Integer, db.ForeignKey("utilisateurs.id"), nullable = False)
    date_creation = db.Column(db.DateTime, default = datetime.now)