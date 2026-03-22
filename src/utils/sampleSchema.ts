export const sampleSchema = `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "E-Commerce Order",
  "type": "object",
  "description": "Schema for an e-commerce order",
  "properties": {
    "orderId": {
      "type": "string",
      "description": "Unique order identifier"
    },
    "orderDate": {
      "type": "string",
      "format": "date-time",
      "description": "Date and time when the order was placed"
    },
    "status": {
      "type": "string",
      "enum": ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      "description": "Current status of the order"
    },
    "customer": {
      "$ref": "#/$defs/Customer"
    },
    "items": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/OrderItem"
      },
      "description": "List of items in the order"
    },
    "shippingAddress": {
      "$ref": "#/$defs/Address"
    },
    "payment": {
      "$ref": "#/$defs/Payment"
    },
    "totalAmount": {
      "type": "number",
      "description": "Total order amount"
    }
  },
  "required": ["orderId", "customer", "items", "totalAmount"],
  "$defs": {
    "Customer": {
      "type": "object",
      "description": "Customer information",
      "properties": {
        "id": { "type": "string" },
        "name": { "type": "string" },
        "email": { "type": "string", "format": "email" },
        "phone": { "type": "string" }
      },
      "required": ["id", "name", "email"]
    },
    "Address": {
      "type": "object",
      "description": "A physical address",
      "properties": {
        "street": { "type": "string" },
        "city": { "type": "string" },
        "state": { "type": "string" },
        "zip": { "type": "string" },
        "country": { "type": "string" }
      },
      "required": ["street", "city", "country"]
    },
    "OrderItem": {
      "type": "object",
      "description": "An item in the order",
      "properties": {
        "productId": { "type": "string" },
        "name": { "type": "string" },
        "quantity": { "type": "integer", "minimum": 1 },
        "unitPrice": { "type": "number" },
        "discount": { "type": "number", "default": 0 }
      },
      "required": ["productId", "name", "quantity", "unitPrice"]
    },
    "Payment": {
      "type": "object",
      "description": "Payment details",
      "properties": {
        "method": {
          "type": "string",
          "enum": ["credit_card", "debit_card", "paypal", "bank_transfer"]
        },
        "transactionId": { "type": "string" },
        "amount": { "type": "number" }
      },
      "required": ["method", "amount"]
    }
  }
}`;
