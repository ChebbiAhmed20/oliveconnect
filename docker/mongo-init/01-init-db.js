// mongosh oliveconnect_db --file validators.js
db = db.getSiblingDB("oliveconnect_db");
// validationLevel "moderate" : ne bloque que les nouveaux documents / mises Ã  jour conformes.
// Champs supplÃ©mentaires autorisÃ©s (ex: _class ajoutÃ© par Spring Data).
const V = {
  utilisateurs: {
  "bsonType": "object",
  "required": [
    "nomComplet",
    "email",
    "motDePasseHash",
    "role",
    "statutCompte"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "nomComplet": {
      "bsonType": "string",
      "minLength": 2
    },
    "email": {
      "bsonType": "string",
      "pattern": "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"
    },
    "motDePasseHash": {
      "bsonType": "string",
      "pattern": "^\\$2[aby]\\$"
    },
    "role": {
      "bsonType": "string",
      "enum": [
        "AGRICULTEUR",
        "RESPONSABLE",
        "ADMINISTRATEUR"
      ]
    },
    "statutCompte": {
      "bsonType": "string",
      "enum": [
        "EN_ATTENTE",
        "ACTIF",
        "SUSPENDU"
      ]
    }
  }
},
  profils_agriculteurs: {
  "bsonType": "object",
  "required": [
    "utilisateurId",
    "numeroAdherent",
    "region"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "utilisateurId": {
      "bsonType": "string"
    },
    "numeroAdherent": {
      "bsonType": "string",
      "pattern": "^ADH-\\d+$"
    },
    "region": {
      "bsonType": "string"
    }
  }
},
  profils_responsables: {
  "bsonType": "object",
  "required": [
    "utilisateurId",
    "typeResponsable",
    "zoneAffectee"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "utilisateurId": {
      "bsonType": "string"
    },
    "typeResponsable": {
      "bsonType": "string",
      "enum": [
        "RESPONSABLE_COLLECTE",
        "RESPONSABLE_LOGISTIQUE",
        "CHEF_EQUIPE",
        "RESPONSABLE_PRESSOIR"
      ]
    },
    "zoneAffectee": {
      "bsonType": "string"
    },
    "demandesEnAttente": {
      "bsonType": "int",
      "minimum": 0
    },
    "entrepotPrincipal": {
      "bsonType": "object",
      "required": [
        "nom"
      ],
      "properties": {
        "nom": {
          "bsonType": "string"
        }
      }
    },
    "nomPressoir": {
      "bsonType": "string"
    },
    "capaciteTotale": {
      "bsonType": "number",
      "minimum": 0
    },
    "capaciteDisponible": {
      "bsonType": "number",
      "minimum": 0
    }
  }
},
  administrateurs: {
  "bsonType": "object",
  "required": [
    "utilisateurId",
    "niveauAdmin",
    "permissions"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "utilisateurId": {
      "bsonType": "string"
    },
    "niveauAdmin": {
      "bsonType": "string",
      "enum": [
        "SUPER_ADMIN",
        "ADMIN"
      ]
    },
    "permissions": {
      "bsonType": "array",
      "items": {
        "bsonType": "string",
        "enum": [
          "GERER_COMPTES",
          "SUPERVISER_SERVEUR"
        ]
      }
    }
  }
},
  vergers: {
  "bsonType": "object",
  "required": [
    "nom",
    "zone",
    "variete",
    "localisation",
    "agriculteurId",
    "statutRecolte"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "nom": {
      "bsonType": "string"
    },
    "zone": {
      "bsonType": "string"
    },
    "variete": {
      "bsonType": "string"
    },
    "localisation": {
      "bsonType": "object",
      "required": [
        "type",
        "coordinates"
      ],
      "properties": {
        "type": {
          "bsonType": "string",
          "enum": [
            "Point"
          ]
        },
        "coordinates": {
          "bsonType": "array",
          "items": {
            "bsonType": "number"
          },
          "minItems": 2,
          "maxItems": 2
        }
      }
    },
    "agriculteurId": {
      "bsonType": "string"
    },
    "statutRecolte": {
      "bsonType": "string",
      "enum": [
        "EN_PRODUCTION",
        "PRET_A_RECOLTER",
        "RECOLTE_EN_COURS",
        "RECOLTE_TERMINEE",
        "ARCHIVE"
      ]
    },
    "derniereMaturite": {
      "bsonType": "object",
      "required": [
        "indice",
        "dateSignalement"
      ],
      "properties": {
        "indice": {
          "bsonType": "string",
          "enum": [
            "EN_COURS",
            "OPTIMALE",
            "DEPASSEE"
          ]
        },
        "dateSignalement": {
          "bsonType": "date"
        }
      }
    },
    "rendementActuel": {
      "bsonType": "object",
      "required": [
        "kgHa"
      ],
      "properties": {
        "kgHa": {
          "bsonType": "number",
          "minimum": 0
        },
        "qualite": {
          "bsonType": "string"
        }
      }
    },
    "historique": {
      "bsonType": "array",
      "items": {
        "bsonType": "object",
        "required": [
          "date",
          "quantite"
        ],
        "properties": {
          "date": {
            "bsonType": "date"
          },
          "quantite": {
            "bsonType": "number",
            "minimum": 0
          },
          "qualite": {
            "bsonType": "string"
          }
        }
      }
    }
  }
},
  declarations_collecte: {
  "bsonType": "object",
  "required": [
    "verger",
    "agriculteur",
    "type",
    "quantiteEstimee",
    "statutActuel",
    "historiqueStatuts"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "verger": {
      "bsonType": "object",
      "required": [
        "id",
        "nom"
      ],
      "properties": {
        "id": {
          "bsonType": "string"
        },
        "nom": {
          "bsonType": "string"
        },
        "zone": {
          "bsonType": "string"
        }
      }
    },
    "agriculteur": {
      "bsonType": "object",
      "required": [
        "id"
      ],
      "properties": {
        "id": {
          "bsonType": "string"
        },
        "numero": {
          "bsonType": "string"
        }
      }
    },
    "type": {
      "bsonType": "string",
      "enum": [
        "PLANIFIEE",
        "URGENTE"
      ]
    },
    "quantiteEstimee": {
      "bsonType": "number",
      "minimum": 0,
      "exclusiveMinimum": true
    },
    "dateSouhaitee": {
      "bsonType": "date"
    },
    "statutActuel": {
      "bsonType": "string",
      "enum": [
        "SOUMISE",
        "VALIDEE",
        "REFUSEE",
        "PLANIFIEE",
        "EN_COURS",
        "TERMINEE",
        "ANNULEE"
      ]
    },
    "historiqueStatuts": {
      "bsonType": "array",
      "items": {
        "bsonType": "object",
        "required": [
          "statut",
          "date"
        ],
        "properties": {
          "statut": {
            "bsonType": "string",
            "enum": [
              "SOUMISE",
              "VALIDEE",
              "REFUSEE",
              "PLANIFIEE",
              "EN_COURS",
              "TERMINEE",
              "ANNULEE"
            ]
          },
          "date": {
            "bsonType": "date"
          }
        }
      },
      "minItems": 1
    }
  }
},
  ressources: {
  "bsonType": "object",
  "required": [
    "type",
    "nom",
    "statut"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "type": {
      "bsonType": "string",
      "enum": [
        "BENNE",
        "TRACTEUR",
        "MATERIEL",
        "OUVRIER"
      ]
    },
    "nom": {
      "bsonType": "string"
    },
    "capacite": {
      "bsonType": "number",
      "minimum": 0
    },
    "statut": {
      "bsonType": "string",
      "enum": [
        "DISPONIBLE",
        "INDISPONIBLE",
        "HORS_SERVICE"
      ]
    },
    "gestionnaireId": {
      "bsonType": "string"
    },
    "nomEntrepot": {
      "bsonType": "string"
    },
    "version": {
      "bsonType": "int",
      "minimum": 0
    }
  }
},
  tournees: {
  "bsonType": "object",
  "required": [
    "dateDebut",
    "statut",
    "vergerConcerne",
    "ressources",
    "responsableCollecteId"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "dateDebut": {
      "bsonType": "date"
    },
    "dateFin": {
      "bsonType": "date"
    },
    "statut": {
      "bsonType": "string",
      "enum": [
        "PLANIFIEE",
        "EN_COURS",
        "TERMINEE",
        "ANNULEE",
        "A_REPLANIFIER"
      ]
    },
    "chefEquipe": {
      "bsonType": "object",
      "required": [
        "id",
        "nom"
      ],
      "properties": {
        "id": {
          "bsonType": "string"
        },
        "nom": {
          "bsonType": "string"
        }
      }
    },
    "vergerConcerne": {
      "bsonType": "object",
      "required": [
        "id",
        "nom"
      ],
      "properties": {
        "id": {
          "bsonType": "string"
        },
        "nom": {
          "bsonType": "string"
        }
      }
    },
    "ressources": {
      "bsonType": "array",
      "items": {
        "bsonType": "object",
        "required": [
          "ressourceId",
          "type"
        ],
        "properties": {
          "ressourceId": {
            "bsonType": "string"
          },
          "type": {
            "bsonType": "string",
            "enum": [
              "BENNE",
              "TRACTEUR",
              "MATERIEL",
              "OUVRIER"
            ]
          },
          "nom": {
            "bsonType": "string"
          },
          "capacite": {
            "bsonType": "number",
            "minimum": 0
          }
        }
      }
    },
    "chefEquipeId": {
      "bsonType": "string"
    },
    "responsableCollecteId": {
      "bsonType": "string"
    },
    "version": {
      "bsonType": "int",
      "minimum": 0
    }
  }
},
  kpis: {
  "bsonType": "object",
  "required": [
    "periode",
    "typeKPI",
    "valeur",
    "unite"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "periode": {
      "bsonType": "string",
      "pattern": "^\\d{4}-(0[1-9]|1[0-2])$"
    },
    "typeKPI": {
      "bsonType": "string",
      "enum": [
        "RENDEMENT",
        "DELAI_COLLECTE",
        "TAUX_REMPLISSAGE"
      ]
    },
    "verger": {
      "bsonType": "object",
      "required": [
        "id",
        "nom"
      ],
      "properties": {
        "id": {
          "bsonType": "string"
        },
        "nom": {
          "bsonType": "string"
        }
      }
    },
    "zone": {
      "bsonType": "string"
    },
    "valeur": {
      "bsonType": "number"
    },
    "unite": {
      "bsonType": "string",
      "enum": [
        "kg/ha",
        "jours",
        "%"
      ]
    }
  }
},
  receptions_pressoir: {
  "bsonType": "object",
  "required": [
    "tourneeId",
    "poidsTotalKg",
    "qualite",
    "dateReception"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "tourneeId": {
      "bsonType": "string"
    },
    "vergerNom": {
      "bsonType": "string"
    },
    "poidsTotalKg": {
      "bsonType": "number",
      "minimum": 0,
      "exclusiveMinimum": true
    },
    "qualite": {
      "bsonType": "string"
    },
    "dateReception": {
      "bsonType": "date"
    }
  }
},
  notifications: {
  "bsonType": "object",
  "required": [
    "destinataireId",
    "type",
    "message",
    "statutEnvoi",
    "lue",
    "dateCreation"
  ],
  "properties": {
    "_id": {
      "bsonType": "string"
    },
    "destinataireId": {
      "bsonType": "string"
    },
    "type": {
      "bsonType": "string",
      "enum": [
        "DECLARATION_SOUMISE",
        "DECLARATION_VALIDEE",
        "DECLARATION_REFUSEE",
        "TOURNEE_PLANIFIEE",
        "A_REPLANIFIER",
        "TOURNEE_ANNULEE"
      ]
    },
    "message": {
      "bsonType": "string"
    },
    "reference": {
      "bsonType": "object",
      "required": [
        "type",
        "id"
      ],
      "properties": {
        "type": {
          "bsonType": "string",
          "enum": [
            "DECLARATION",
            "TOURNEE"
          ]
        },
        "id": {
          "bsonType": "string"
        }
      }
    },
    "canal": {
      "bsonType": "string",
      "enum": [
        "IN_APP",
        "EMAIL",
        "SMS"
      ]
    },
    "statutEnvoi": {
      "bsonType": "string",
      "enum": [
        "EN_ATTENTE",
        "ENVOYEE",
        "ECHEC"
      ]
    },
    "tentatives": {
      "bsonType": "int",
      "minimum": 0
    },
    "lue": {
      "bsonType": "bool"
    },
    "dateCreation": {
      "bsonType": "date"
    }
  }
},
};
for (const [name, schema] of Object.entries(V)) {
  if (!db.getCollectionNames().includes(name)) db.createCollection(name);
  db.runCommand({ collMod: name, validator: { $jsonSchema: schema },
                  validationLevel: "moderate", validationAction: "error" });
  print("validator OK: " + name);
}


// ExÃ©cutÃ© avec mongosh sur la base oliveconnect_db
db = db.getSiblingDB("oliveconnect_db");

db.vergers.createIndex({ localisation: "2dsphere" });
db.vergers.createIndex({ zone: 1, statutRecolte: 1 });
db.ressources.createIndex({ type: 1, statut: 1 });
db.kpis.createIndex({ periode: 1, typeKPI: 1 });
db.declarations_collecte.createIndex({ "agriculteur.id": "hashed" });
db.utilisateurs.createIndex({ email: 1 }, { unique: true });
print("Indexes OK");

