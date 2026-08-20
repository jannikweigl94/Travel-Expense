# Travel Expense Desk

Ein responsiver MVP zur Erfassung von Reisekosten mit Belegpflicht, Dashboard, Suche, Kategorie-Filter, Dark Mode und Report-Ansicht. Die Oberfläche ist auf die Erweiterungen aus dem Master-Prompt vorbereitet: OCR, Kilometerabrechnung, Tagespauschalen und Genehmigungen haben eigene Navigations-/API-Schnittstellen.

## Start

Voraussetzung ist Node.js 20 oder neuer.

```bash
npm install
npm run dev
```

Die Oberfläche ist danach unter `http://localhost:5173` verfügbar. Die Upload-API kann in einem zweiten Terminal mit `npm run api` auf `http://localhost:3001` gestartet werden.

## Enthalten

- React + TypeScript + Vite, responsive Mobile-/Desktop-Layout
- Dashboard mit KPI-Karten, Kategorie-Donut und Monatsbalken
- Kostenliste mit Volltextsuche, Kategorie-Filter und Löschen
- Formular mit Datum-, Kategorie-, Betrag-, Währungs- und Belegvalidierung
- Belegauswahl für JPG, JPEG, PNG und PDF; Backend-Limit 20 MB
- Report-Ansicht als vorbereitete Exportfläche
- Heller/dunkler Modus
- Express-Endpunkte `/api/health` und `POST /api/expenses`
- Upload-Verzeichnis als spätere Storage-Abstraktion für Azure Blob Storage

## Datenmodell

Die geplante Persistenz orientiert sich an `User`, `Trip`, `Expense`, `Mileage` und `Approval`. Der aktuelle MVP hält Beispieldaten im Frontend und akzeptiert Uploads im Express-Backend. Als nächster produktiver Schritt sollte `Expense` mit SQLite (MVP) oder PostgreSQL (Mehrbenutzerbetrieb) persistiert und die Oberfläche an die REST-Endpunkte angebunden werden.

```text
Expense(id, tripId, category, expenseDate, vendor, description,
	netAmount, taxAmount, grossAmount, currency, receiptPath,
	ocrData, status, createdAt, updatedAt)
```

## Architektur-Erweiterungen

`ocrStatus: pending` ist bereits Teil des Upload-Responses. Ein späterer OCR-Service kann dort Azure AI Document Intelligence anbinden, ohne das Upload-API zu verändern. Rollen, Audit-Trail, Microsoft Entra ID, SAP-/Excel-/PDF-Export und i18n sollten als getrennte Module hinter der REST-Schicht ergänzt werden.