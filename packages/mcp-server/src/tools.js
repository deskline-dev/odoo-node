"use strict";

/**
 * The tool surface. It mirrors the SDK's record layer: the SDK
 * exposes one resource class per Odoo resource with the
 * operations Deskline exposes for it, so this server exposes one
 * tool per operation and takes the resource as a parameter. The
 * resource list is the SDK's RESOURCES (50 resources);
 * the fallback copy below is the same list, used before the SDK is
 * built.
 */

const FALLBACK_RESOURCES = [
  "accounts",
  "aged-creditors",
  "aged-debtors",
  "attachments",
  "balance-sheet",
  "bank-accounts",
  "bank-feed-accounts",
  "bank-feed-statements",
  "bill-credit-notes",
  "bill-payments",
  "bills",
  "categories",
  "companies",
  "company-info",
  "credit-notes",
  "customers",
  "departments",
  "employees",
  "expense-categories",
  "expense-reports",
  "expenses",
  "fiscal-periods",
  "general-ledger-transactions",
  "goods-receipts",
  "invoice-items",
  "invoices",
  "journal-entries",
  "journals",
  "ledger-accounts",
  "locations",
  "payment-methods",
  "payments",
  "profit-and-loss",
  "projects",
  "purchase-orders",
  "quotes",
  "refunds",
  "sales-orders",
  "sales-receipts",
  "subsidiaries",
  "suppliers",
  "tax-rates",
  "time-entries",
  "tracking-categories",
  "trial-balance",
  "vendors",
  "items",
  "connections",
  "organisations",
  "contacts",
];

/** The SDK's RESOURCES when the SDK is built, else the copy above. */
function getResources() {
  try {
    // eslint-disable-next-line global-require
    const sdk = require("deskline-odoo");
    if (Array.isArray(sdk.RESOURCES) && sdk.RESOURCES.length > 0) {
      return sdk.RESOURCES.map((entry) => entry.resource);
    }
  } catch {
    // SDK not built yet; the fallback list above is the same resources.
  }
  return [...FALLBACK_RESOURCES];
}

const WRITE_TOOLS = new Set([
  "odoo_create_record",
  "odoo_update_record",
  "odoo_void_record",
  "odoo_delete_record",
  "odoo_batch_records",
]);

function buildTools(resources) {
  const resource = {
    type: "string",
    enum: resources,
    description: "Odoo resource, by its API name.",
  };
  const recordId = { type: "string", description: "The record's ID." };
  return [
    {
      name: "odoo_list_records",
      description:
        "List one page of Odoo records of a given resource through Deskline, in real time. Returns the page plus its next cursor.",
      inputSchema: {
        type: "object",
        properties: {
          resource,
          limit: { type: "number", description: "Page size." },
          cursor: { type: "string", description: "Cursor from a previous page." },
        },
        required: ["resource"],
      },
    },
    {
      name: "odoo_get_record",
      description: "Get one Odoo record by ID.",
      inputSchema: {
        type: "object",
        properties: { resource, recordId },
        required: ["resource", "recordId"],
      },
    },
    {
      name: "odoo_create_record",
      description:
        "Create a Odoo record. The data object carries the record's fields.",
      inputSchema: {
        type: "object",
        properties: {
          resource,
          data: { type: "object", description: "Fields for the new record." },
        },
        required: ["resource", "data"],
      },
    },
    {
      name: "odoo_update_record",
      description:
        "Update a Odoo record. The data object carries the fields to change.",
      inputSchema: {
        type: "object",
        properties: {
          resource,
          recordId,
          data: { type: "object", description: "Fields to change." },
        },
        required: ["resource", "recordId", "data"],
      },
    },
    {
      name: "odoo_void_record",
      description: "Void a Odoo record, where Odoo supports voiding that resource.",
      inputSchema: {
        type: "object",
        properties: { resource, recordId },
        required: ["resource", "recordId"],
      },
    },
    {
      name: "odoo_delete_record",
      description:
        "Delete a Odoo record. Needs a delete-scoped Deskline API key; the server sends the required confirmation.",
      inputSchema: {
        type: "object",
        properties: { resource, recordId },
        required: ["resource", "recordId"],
      },
    },
    {
      name: "odoo_batch_records",
      description:
        "Apply one operation to many Odoo records of one resource in a single call.",
      inputSchema: {
        type: "object",
        properties: {
          resource,
          records: { type: "array", items: { type: "object" }, description: "The records to apply the operation to." },
          itemOperation: { type: "string", enum: ["create", "update", "delete"], description: "The operation to apply to each record." },
        },
        required: ["resource", "records"],
      },
    }
  ];
}

module.exports = { buildTools, getResources, WRITE_TOOLS, FALLBACK_RESOURCES };
