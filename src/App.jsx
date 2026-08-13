import { useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  Printer,
  FileText,
  User,
  Building2,
  Calculator,
  Pencil,
  Search,
  X,
  Save,
  Eye,
  Users,
  LayoutDashboard,
  CheckCircle2,
} from "lucide-react";

import "./App.css";

const COMPANY = {
  name: "Eray Digital S.A.R.L",
  shortName: "Eray Digital",
  nif: "20186406",
  stat: "631111 11 2024 0 10949",
  rc: "2024B00929",
  phone: "+261 38 82 180 33",
  email: "eraydigital.direction@gmail.com",
  address: "IVN 68 TER ANKADITAPAKA AVARATRA",
};

const TYPE_LABELS = {
  PROFORMA: "FACTURE PRO FORMA",
  AVANCE: "FACTURE D'AVANCE",
  DEFINITIVE: "FACTURE DÉFINITIVE",
};

const getToday = () => new Date();

const formatDate = (date = new Date()) => {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

const formatMoney = (amount) => {
  return (
    new Intl.NumberFormat("fr-FR", {
      maximumFractionDigits: 0,
    }).format(Math.max(0, Number(amount) || 0)) + " Ar"
  );
};

const getInvoices = () => {
  try {
    return JSON.parse(localStorage.getItem("invoices")) || [];
  } catch {
    return [];
  }
};

const getClients = () => {
  try {
    return JSON.parse(localStorage.getItem("clients")) || [];
  } catch {
    return [];
  }
};

const generateInvoiceNumber = () => {
  const invoices = getInvoices();
  const year = getToday().getFullYear();

  const numbers = invoices
    .map((invoice) => {
      const match = String(invoice.numero || "").match(/(\d+)$/);
      return match ? Number(match[1]) : 0;
    })
    .filter(Boolean);

  const nextNumber = numbers.length ? Math.max(...numbers) + 1 : 1;

  return `FACT-${year}-${String(nextNumber).padStart(3, "0")}`;
};

const createEmptyClient = () => ({
  nom: "",
  telephone: "",
  email: "",
  adresse: "",
});

const createDefaultItems = () => [
  {
    id: Date.now(),
    description: "Développement d'un site dynamique",
    quantite: 1,
    prix: 1000000,
  },
];

function App() {
  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

  const [page, setPage] = useState("new");

  // --------------------------------------------------
  // FACTURE
  // --------------------------------------------------

  const [invoiceNumber, setInvoiceNumber] = useState(
    generateInvoiceNumber()
  );

  const [invoiceType, setInvoiceType] = useState("PROFORMA");

  const [invoiceDate, setInvoiceDate] = useState(formatDate());

  const [client, setClient] = useState(createEmptyClient());

  const [items, setItems] = useState(createDefaultItems());

  const [avance, setAvance] = useState(400000);

  const [editingId, setEditingId] = useState(null);

  // --------------------------------------------------
  // LISTES
  // --------------------------------------------------

  const [invoices, setInvoices] = useState(getInvoices());

  const [clients, setClients] = useState(getClients());

  const [search, setSearch] = useState("");

  // --------------------------------------------------
  // CALCULS
  // --------------------------------------------------

  const total = useMemo(() => {
    return items.reduce((sum, item) => {
      const quantity = Number(item.quantite) || 0;
      const price = Number(item.prix) || 0;

      return sum + quantity * price;
    }, 0);
  }, [items]);

  const avanceEffective =
    invoiceType === "AVANCE"
      ? Math.min(Math.max(Number(avance) || 0, 0), total)
      : 0;

  const restant = Math.max(total - avanceEffective, 0);

  // --------------------------------------------------
  // TYPE FACTURE
  // --------------------------------------------------

  const getInvoiceTitle = () => {
    return TYPE_LABELS[invoiceType];
  };

  const getConditions = () => {
    if (invoiceType === "PROFORMA") {
      return {
        title: "Conditions de la facture pro forma",
        text: "La présente facture pro forma constitue une estimation des prestations demandées. Elle ne constitue pas une preuve de paiement.",
      };
    }

    if (invoiceType === "AVANCE") {
      return {
        title: "Conditions de paiement",
        text: `La présente facture correspond à une avance reçue de ${formatMoney(
          avanceEffective
        )}. Le solde restant est de ${formatMoney(
          restant
        )}.`,
      };
    }

    return {
      title: "Conditions",
      text: "La présente facture correspond aux prestations réalisées. Le montant indiqué est dû conformément aux conditions convenues entre les deux parties.",
    };
  };

  // --------------------------------------------------
  // CLIENT
  // --------------------------------------------------

  const updateClient = (field, value) => {
    setClient((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // --------------------------------------------------
  // ITEMS
  // --------------------------------------------------

  const addItem = () => {
    setItems((previous) => [
      ...previous,
      {
        id: Date.now(),
        description: "",
        quantite: 1,
        prix: 0,
      },
    ]);
  };

  const removeItem = (id) => {
    if (items.length === 1) {
      setItems([
        {
          id: Date.now(),
          description: "",
          quantite: 1,
          prix: 0,
        },
      ]);

      return;
    }

    setItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const updateItem = (id, field, value) => {
    setItems((previous) =>
      previous.map((item) => {
        if (item.id !== id) {
          return item;
        }

        if (field === "quantite") {
          return {
            ...item,
            quantite: Math.max(1, Number(value) || 1),
          };
        }

        if (field === "prix") {
          return {
            ...item,
            prix: Math.max(0, Number(value) || 0),
          };
        }

        return {
          ...item,
          [field]: value,
        };
      })
    );
  };

  // --------------------------------------------------
  // NOUVELLE FACTURE
  // --------------------------------------------------

  const resetForm = () => {
    setInvoiceNumber(generateInvoiceNumber());
    setInvoiceType("PROFORMA");
    setInvoiceDate(formatDate());
    setClient(createEmptyClient());
    setItems(createDefaultItems());
    setAvance(400000);
    setEditingId(null);
    setPage("new");
  };

  // --------------------------------------------------
  // SAUVEGARDER
  // --------------------------------------------------

  const saveInvoice = () => {
    if (!client.nom.trim()) {
      alert("Veuillez saisir le nom du client.");
      return;
    }

    const validItems = items.filter(
      (item) =>
        item.description.trim() &&
        Number(item.quantite) > 0 &&
        Number(item.prix) >= 0
    );

    if (validItems.length === 0) {
      alert("Veuillez ajouter au moins une prestation.");
      return;
    }

    const invoice = {
      id: editingId || Date.now(),
      numero: invoiceNumber,
      date: invoiceDate,
      type: invoiceType,

      client: {
        ...client,
      },

      items: validItems,

      total,

      avance: avanceEffective,

      restant,

      createdAt:
        editingId ||
        new Date().toISOString(),
    };

    let updatedInvoices;

    if (editingId) {
      updatedInvoices = invoices.map((item) =>
        item.id === editingId ? invoice : item
      );
    } else {
      updatedInvoices = [...invoices, invoice];
    }

    localStorage.setItem(
      "invoices",
      JSON.stringify(updatedInvoices)
    );

    setInvoices(updatedInvoices);

    // Sauvegarde automatique du client
    const existingClients = getClients();

    const clientAlreadyExists = existingClients.some(
      (item) =>
        item.email &&
        client.email &&
        item.email.toLowerCase() === client.email.toLowerCase()
    );

    let updatedClients = existingClients;

    if (!clientAlreadyExists) {
      updatedClients = [
        ...existingClients,
        {
          id: Date.now(),
          ...client,
        },
      ];

      localStorage.setItem(
        "clients",
        JSON.stringify(updatedClients)
      );

      setClients(updatedClients);
    }

    alert(
      editingId
        ? "Facture modifiée avec succès."
        : "Facture enregistrée avec succès."
    );

    setPage("invoices");
  };

  // --------------------------------------------------
  // MODIFIER
  // --------------------------------------------------

  const editInvoice = (invoice) => {
    setEditingId(invoice.id);

    setInvoiceNumber(invoice.numero);
    setInvoiceDate(invoice.date);
    setInvoiceType(invoice.type);

    setClient(invoice.client || createEmptyClient());

    setItems(
      invoice.items?.length
        ? invoice.items
        : createDefaultItems()
    );

    setAvance(invoice.avance || 0);

    setPage("new");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // SUPPRIMER
  // --------------------------------------------------

  const deleteInvoice = (id) => {
    const confirmation = window.confirm(
      "Voulez-vous vraiment supprimer cette facture ?"
    );

    if (!confirmation) {
      return;
    }

    const updatedInvoices = invoices.filter(
      (invoice) => invoice.id !== id
    );

    localStorage.setItem(
      "invoices",
      JSON.stringify(updatedInvoices)
    );

    setInvoices(updatedInvoices);
  };

  // --------------------------------------------------
  // CHARGER UN CLIENT
  // --------------------------------------------------

  const useClient = (selectedClient) => {
    setClient({
      nom: selectedClient.nom || "",
      telephone: selectedClient.telephone || "",
      email: selectedClient.email || "",
      adresse: selectedClient.adresse || "",
    });

    setPage("new");
  };

  // --------------------------------------------------
  // FILTRE
  // --------------------------------------------------

  const filteredInvoices = invoices.filter((invoice) => {
    const value = search.toLowerCase();

    return (
      invoice.numero?.toLowerCase().includes(value) ||
      invoice.client?.nom?.toLowerCase().includes(value) ||
      invoice.type?.toLowerCase().includes(value)
    );
  });

  const filteredClients = clients.filter((item) => {
    const value = search.toLowerCase();

    return (
      item.nom?.toLowerCase().includes(value) ||
      item.email?.toLowerCase().includes(value) ||
      item.telephone?.toLowerCase().includes(value)
    );
  });

  // --------------------------------------------------
  // IMPRESSION
  // --------------------------------------------------

  const printInvoice = () => {
    window.print();
  };

  // --------------------------------------------------
  // PAGE NOUVELLE FACTURE
  // --------------------------------------------------

  const renderNewInvoice = () => {
    return (
      <>
        <header className="topbar no-print">
          <div>
            <h1>
              {editingId
                ? "Modifier la facture"
                : "Nouvelle facture"}
            </h1>

            <p>
              Créez rapidement une facture professionnelle.
            </p>
          </div>

          <div className="top-actions">
            <button
              className="save-btn"
              onClick={saveInvoice}
            >
              <Save size={18} />
              {editingId ? "Modifier" : "Enregistrer"}
            </button>

            <button
              className="print-btn"
              onClick={printInvoice}
            >
              <Printer size={18} />
              Imprimer
            </button>
          </div>
        </header>

        <div className="workspace">
          {/* ============================= */}
          {/* FORMULAIRE */}
          {/* ============================= */}

          <section className="editor no-print">
            {/* TYPE */}

            <div className="card">
              <div className="card-title">
                <FileText size={21} />

                <div>
                  <h2>Type de facture</h2>

                  <p>
                    Choisissez le type de document.
                  </p>
                </div>
              </div>

              <div className="type-buttons">
                <button
                  type="button"
                  className={
                    invoiceType === "PROFORMA"
                      ? "selected"
                      : ""
                  }
                  onClick={() =>
                    setInvoiceType("PROFORMA")
                  }
                >
                  Pro Forma
                </button>

                <button
                  type="button"
                  className={
                    invoiceType === "AVANCE"
                      ? "selected"
                      : ""
                  }
                  onClick={() =>
                    setInvoiceType("AVANCE")
                  }
                >
                  Facture Avance
                </button>

                <button
                  type="button"
                  className={
                    invoiceType === "DEFINITIVE"
                      ? "selected"
                      : ""
                  }
                  onClick={() =>
                    setInvoiceType("DEFINITIVE")
                  }
                >
                  Définitive
                </button>
              </div>
            </div>

            {/* CLIENT */}

            <div className="card">
              <div className="card-title">
                <User size={21} />

                <div>
                  <h2>Informations client</h2>

                  <p>
                    Informations du client concerné.
                  </p>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Nom du client *</label>

                  <input
                    type="text"
                    placeholder="Ex : Jean Rakoto"
                    value={client.nom}
                    onChange={(e) =>
                      updateClient(
                        "nom",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="field">
                  <label>Téléphone</label>

                  <input
                    type="text"
                    placeholder="+261..."
                    value={client.telephone}
                    onChange={(e) =>
                      updateClient(
                        "telephone",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="field">
                  <label>E-mail</label>

                  <input
                    type="email"
                    placeholder="client@email.com"
                    value={client.email}
                    onChange={(e) =>
                      updateClient(
                        "email",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="field">
                  <label>Adresse</label>

                  <input
                    type="text"
                    placeholder="Adresse du client"
                    value={client.adresse}
                    onChange={(e) =>
                      updateClient(
                        "adresse",
                        e.target.value
                      )
                    }
                  />
                </div>
              </div>
            </div>

            {/* SERVICES */}

            <div className="card">
              <div className="card-title">
                <Building2 size={21} />

                <div>
                  <h2>Services / Produits</h2>

                  <p>
                    Ajoutez les éléments de la facture.
                  </p>
                </div>
              </div>

              <div className="items">
                {items.map((item) => (
                  <div
                    className="item-row"
                    key={item.id}
                  >
                    <div className="field description">
                      <label>Description *</label>

                      <input
                        type="text"
                        placeholder="Ex : Création d'un site web"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "description",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div className="field small">
                      <label>Qté</label>

                      <input
                        type="number"
                        min="1"
                        value={item.quantite}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "quantite",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div className="field price">
                      <label>Prix unitaire</label>

                      <input
                        type="number"
                        min="0"
                        value={item.prix}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "prix",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() =>
                        removeItem(item.id)
                      }
                      title="Supprimer"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="add-btn"
                onClick={addItem}
              >
                <Plus size={18} />
                Ajouter une ligne
              </button>
            </div>

            {/* AVANCE */}

            {invoiceType === "AVANCE" && (
              <div className="card">
                <div className="card-title">
                  <Calculator size={21} />

                  <div>
                    <h2>Paiement</h2>

                    <p>
                      Indiquez le montant de l'avance
                      reçue.
                    </p>
                  </div>
                </div>

                <div className="payment-grid">
                  <div className="field">
                    <label>Avance reçue</label>

                    <input
                      type="number"
                      min="0"
                      value={avance}
                      onChange={(e) =>
                        setAvance(
                          Math.max(
                            0,
                            Number(e.target.value) || 0
                          )
                        )
                      }
                    />
                  </div>

                  <div className="payment-result">
                    <span>Reste à payer</span>

                    <strong>
                      {formatMoney(restant)}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* ============================= */}
          {/* APERCU FACTURE */}
          {/* ============================= */}

          <section className="preview-container">
            <div className="preview-header no-print">
              <div>
                <span>Aperçu</span>

                <small>
                  Document en temps réel
                </small>
              </div>

              <span className="preview-status">
                <CheckCircle2 size={15} />
                Aperçu actif
              </span>
            </div>

            <div className="invoice">
              {/* HEADER */}

              <div className="invoice-header">
                <div className="company">
                  <div className="company-logo">
                    ED
                  </div>

                  <div>
                    <h3>{COMPANY.shortName}</h3>

                    <p>S.A.R.L</p>
                  </div>
                </div>

                <div className="invoice-title">
                  <h2>{getInvoiceTitle()}</h2>

                  <p>
                    N° {invoiceNumber}
                  </p>

                  <p>{invoiceDate}</p>
                </div>
              </div>

              <div className="red-line"></div>

              {/* INFORMATIONS */}

              <div className="invoice-info">
                <div>
                  <span>FACTURÉ À</span>

                  <strong>
                    {client.nom ||
                      "Nom du client"}
                  </strong>

                  <p>
                    {client.telephone ||
                      "+261 XX XX XXX XX"}
                  </p>

                  <p>
                    {client.email ||
                      "client@email.com"}
                  </p>

                  <p>
                    {client.adresse ||
                      "Adresse du client"}
                  </p>
                </div>

                <div className="company-details">
                  <span>ENTREPRISE</span>

                  <strong>
                    {COMPANY.name}
                  </strong>

                  <p>
                    NIF : {COMPANY.nif}
                  </p>

                  <p>
                    STAT : {COMPANY.stat}
                  </p>

                  <p>
                    RC : {COMPANY.rc}
                  </p>
                </div>
              </div>

              {/* TABLE */}

              <table className="invoice-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Qté</th>
                    <th>Prix unitaire</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>
                          {item.description ||
                            "Service"}
                        </strong>

                        {item.description && (
                          <small>
                            Service / prestation
                          </small>
                        )}
                      </td>

                      <td>
                        {item.quantite}
                      </td>

                      <td>
                        {formatMoney(
                          item.prix
                        )}
                      </td>

                      <td>
                        {formatMoney(
                          item.quantite *
                            item.prix
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* TOTAL */}

              <div className="totals">
                <div className="total-row main-total">
                  <span>Prix total</span>

                  <strong>
                    {formatMoney(total)}
                  </strong>
                </div>

                {invoiceType === "AVANCE" && (
                  <>
                    <div className="total-row">
                      <span>
                        Avance reçue
                      </span>

                      <strong>
                        {formatMoney(
                          avanceEffective
                        )}
                      </strong>
                    </div>

                    <div className="total-row remaining">
                      <span>
                        Reste à payer
                      </span>

                      <strong>
                        {formatMoney(restant)}
                      </strong>
                    </div>
                  </>
                )}
              </div>

              {/* CONDITIONS */}

              <div className="conditions">
                <h4>
                  {getConditions().title}
                </h4>

                <p>
                  {getConditions().text}
                </p>

                <p>
                  Merci pour votre confiance.
                </p>
              </div>

              {/* FOOTER */}

              <div className="invoice-footer">
                <div>
                  <strong>
                    {COMPANY.name}
                  </strong>

                  <p>
                    {COMPANY.phone}
                  </p>

                  <p>
                    {COMPANY.email}
                  </p>
                </div>

                <div className="signature">
                  Signature
                </div>
              </div>
            </div>
          </section>
        </div>
      </>
    );
  };

  // --------------------------------------------------
  // PAGE FACTURES
  // --------------------------------------------------

  const renderInvoices = () => {
    return (
      <div className="page-container">
        <header className="page-header no-print">
          <div>
            <h1>Factures</h1>

            <p>
              Consultez et gérez vos factures.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={resetForm}
          >
            <Plus size={18} />
            Nouvelle facture
          </button>
        </header>

        <div className="list-toolbar no-print">
          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Rechercher une facture..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            {search && (
              <button
                onClick={() => setSearch("")}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="table-card">
          {filteredInvoices.length === 0 ? (
            <div className="empty-state">
              <FileText size={45} />

              <h3>
                Aucune facture
              </h3>

              <p>
                Commencez par créer votre
                première facture.
              </p>

              <button
                className="primary-btn"
                onClick={resetForm}
              >
                <Plus size={18} />
                Créer une facture
              </button>
            </div>
          ) : (
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Numéro</th>
                    <th>Date</th>
                    <th>Client</th>
                    <th>Type</th>
                    <th>Total</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredInvoices.map(
                    (invoice) => (
                      <tr key={invoice.id}>
                        <td>
                          <strong>
                            {invoice.numero}
                          </strong>
                        </td>

                        <td>
                          {invoice.date}
                        </td>

                        <td>
                          {invoice.client?.nom ||
                            "Client"}
                        </td>

                        <td>
                          <span
                            className={`badge ${invoice.type.toLowerCase()}`}
                          >
                            {invoice.type ===
                            "PROFORMA"
                              ? "Pro Forma"
                              : invoice.type ===
                                "AVANCE"
                              ? "Avance"
                              : "Définitive"}
                          </span>
                        </td>

                        <td>
                          <strong>
                            {formatMoney(
                              invoice.total
                            )}
                          </strong>
                        </td>

                        <td>
                          <span className="status">
                            <CheckCircle2
                              size={14}
                            />
                            Enregistrée
                          </span>
                        </td>

                        <td>
                          <div className="row-actions">
                            <button
                              className="icon-btn"
                              title="Modifier"
                              onClick={() =>
                                editInvoice(
                                  invoice
                                )
                              }
                            >
                              <Pencil
                                size={16}
                              />
                            </button>

                            <button
                              className="icon-btn danger"
                              title="Supprimer"
                              onClick={() =>
                                deleteInvoice(
                                  invoice.id
                                )
                              }
                            >
                              <Trash2
                                size={16}
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  // --------------------------------------------------
  // PAGE CLIENTS
  // --------------------------------------------------

  const renderClients = () => {
    return (
      <div className="page-container">
        <header className="page-header no-print">
          <div>
            <h1>Clients</h1>

            <p>
              Gérez les clients enregistrés.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={resetForm}
          >
            <Plus size={18} />
            Nouvelle facture
          </button>
        </header>

        <div className="list-toolbar no-print">
          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Rechercher un client..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            {search && (
              <button
                onClick={() => setSearch("")}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="table-card">
          {filteredClients.length === 0 ? (
            <div className="empty-state">
              <Users size={45} />

              <h3>
                Aucun client
              </h3>

              <p>
                Les clients seront ajoutés
                automatiquement lors de
                l'enregistrement d'une facture.
              </p>
            </div>
          ) : (
            <div className="client-grid">
              {filteredClients.map(
                (item) => (
                  <div
                    className="client-card"
                    key={item.id}
                  >
                    <div className="client-avatar">
                      {item.nom
                        ?.charAt(0)
                        ?.toUpperCase() ||
                        "C"}
                    </div>

                    <div className="client-content">
                      <h3>
                        {item.nom}
                      </h3>

                      <p>
                        {item.telephone ||
                          "Téléphone non renseigné"}
                      </p>

                      <p>
                        {item.email ||
                          "E-mail non renseigné"}
                      </p>

                      <p>
                        {item.adresse ||
                          "Adresse non renseignée"}
                      </p>
                    </div>

                    <button
                      className="use-client-btn"
                      onClick={() =>
                        useClient(item)
                      }
                    >
                      <FileText size={16} />
                      Utiliser
                    </button>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // --------------------------------------------------
  // APPLICATION
  // --------------------------------------------------

  return (
    <div className="app">
      {/* SIDEBAR */}

      <aside className="sidebar no-print">
        <div className="brand">
          <div className="brand-icon">
            <FileText size={25} />
          </div>

          <div>
            <strong>
              Facturation
            </strong>

            <span>
              Eray Digital
            </span>
          </div>
        </div>

        <nav>
          <button
            className={`nav-item ${
              page === "new"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setPage("new")
            }
          >
            <FileText size={19} />
            Nouvelle facture
          </button>

          <button
            className={`nav-item ${
              page === "invoices"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setPage("invoices")
            }
          >
            <Calculator size={19} />
            Factures

            {invoices.length > 0 && (
              <span className="nav-count">
                {invoices.length}
              </span>
            )}
          </button>

          <button
            className={`nav-item ${
              page === "clients"
                ? "active"
                : ""
            }`}
            onClick={() =>
              setPage("clients")
            }
          >
            <User size={19} />
            Clients

            {clients.length > 0 && (
              <span className="nav-count">
                {clients.length}
              </span>
            )}
          </button>
        </nav>

        <div className="sidebar-footer">
          <Building2 size={16} />

          <span>
            {COMPANY.name}
          </span>
        </div>
      </aside>

      {/* MAIN */}

      <main className="main">
        {page === "new" &&
          renderNewInvoice()}

        {page === "invoices" &&
          renderInvoices()}

        {page === "clients" &&
          renderClients()}
      </main>
    </div>
  );
}

export default App;