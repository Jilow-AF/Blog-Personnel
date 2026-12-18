from extensions import db


class Amitie(db.Model):
    __tablename__ = "amities"

    id = db.Column(db.Integer, primary_key=True)

    utilisateur_id = db.Column(
        db.Integer,
        db.ForeignKey("utilisateurs.id"),
        nullable=False
    )

    ami_id = db.Column(
        db.Integer,
        db.ForeignKey("utilisateurs.id"),
        nullable=False
    )

    __table_args__ = (
        db.UniqueConstraint(
            "utilisateur_id",
            "ami_id",
            name="unique_amitie"
        ),
    )