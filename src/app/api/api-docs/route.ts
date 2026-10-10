import { Content } from "next/font/google";
import { NextResponse } from "next/server";
import { describe } from "node:test";

const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "FundooNotes API",
    version: "1.0.0",
    description: "API documentation for FundooNotes",
  },
  servers: [
    {
      url: "http://localhost:3000",
    },
  ],

  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "token",
      },
    },

    schemas: {
      Signup: {
        type: "object",
        required: ["username", "email", "password"],
        properties: {
          username: {
            type: "string",
            example: "arnav",
          },
          email: {
            type: "string",
            example: "arnav@example.com",
          },
          password: {
            type: "string",
            example: "Password123",
          },
        },
      },

      Login: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: {
            type: "string",
            example: "arnav@example.com",
          },
          password: {
            type: "string",
            example: "Password123",
          },
        },
      },

      VerifyEmail: {
        type: "object",
        required: ["token"],
        properties: {
          token: {
            type: "string",
            example: "verification-token",
          },
        },
      },

      ResetPassword: {
        type: "object",
        required: ["token", "newPassword"],
        properties: {
          token: {
            type: "string",
            example: "reset-token",
          },
          newPassword: {
            type: "string",
            example: "NewPassword123",
          },
        },
      },
    },
  },

  paths: {
    "/api/health": {
      get: {
        summary: "Check API health",
        responses: {
          "200": {
            description: "API is running",
          },
          "500": {
            description: "Database connection failed",
          },
        },
      },
    },

    "/api/users/Signup": {
      post: {
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/Signup",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "User registered successfully",
          },
          "400": {
            description: "User already exists",
          },
          "500": {
            description: "Internal server error",
          },
        },
      },
    },

    "/api/users/login": {
      post: {
        summary: "Login user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/Login",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
          },
          "400": {
            description: "Invalid credentials",
          },
          "500": {
            description: "Internal server error",
          },
        },
      },
    },

    "/api/users/logout": {
      post: {
        summary: "Logout user",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Logout successful",
          },
        },
      },
    },

    "/api/users/me": {
      post: {
        summary: "Get current user",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "User found",
          },
          "401": {
            description: "Authentication required",
          },
        },
      },
    },

    "/api/users/verify-email": {
      post: {
        summary: "Verify email",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/VerifyEmail",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Email verification successful",
          },
          "400": {
            description: "Invalid token",
          },
        },
      },
    },

    "/api/users/forgot-password": {
      post: {
        summary: "Request password reset",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: {
                  email: {
                    type: "string",
                    example: "arnav@example.com",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Password reset link sent",
          },
          "404": {
            description: "User not found",
          },
        },
      },
    },

    "/api/users/reset-password": {
      post: {
        summary: "Reset password",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ResetPassword",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Password reset successfully",
          },
          "401": {
            description: "Invalid or expired token",
          },
        },
      },
    },

    "/api/notes": {
      post: {
        summary: "Create a note",
        "requestBody":{
          "required": true,
          "content":{
            "application/json":{
              "schema":{
                type: "object",
                required: ["title", "content"],
                properties:{
                  title: {
                    type:"string",
                    example:"Shopping list"
                  },
                  content: {
                    type:"string",
                    example: "Buy milk and bread"
                  },
                  labels:{
                    type: "array",
                    items: {
                      type: "string",
                      format: "objectId",
                    },
                    example: [],
                  }
                }
              }
            }
          }
        },
        security: [{ cookieAuth: [] }],
        responses: {
          "201": {
            description: "Note created",
          },
          "500": {
            description: "Internal server error",
          },
        },
      },
    },

    "/api/notes/{id}": {
      get: {
        summary: "Get a note",
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
            },
          },
        ],
        responses: {
          "200": {
            description: "Note retrieved",
          },
        },
      },

      put: {
        summary: "Update a note",
        "requestBody":{
          "required": true,
          "content":{
            "application/json":{
              "schema":{
                type: "object",
                required: ["title", "content"],
                properties:{
                  title: {
                    type:"string",
                    example:"Shopping list"
                  },
                  content: {
                    type:"string",
                    example: "Buy milk and bread"
                  },
                  labels:{
                    type: "array",
                    items: {
                      type: "string",
                      format: "objectId",
                    },
                    example: [],
                  }
                }
              }
            }
          }
        },
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
            },
          },
        ],
        responses: {
          "200": {
            description: "Note updated",
          },
        },
      },
      
      delete: {
        summary: "Delete a note",
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "string",
            },
          },
        ],
        responses: {
          "200": {
            description: "Note deleted",
          },
        },
      },
    },
    
    "/api/labels": {
      post: {
        summary: "Create a label",
        "requestBody":{
          "required": true,
          "content":{
            "application/json":{
              "schema":{
                type: "object",
                required: ["name"],
                properties:{
                  name:{
                        type: String,
                        example: "Work"
                      },
                }
              }
            }
          }
        },
        security: [{ cookieAuth: [] }],
        responses: {
          "201": {
            description: "Label created",
          },
          "400": {
            description: "Invalid request",
          },
          "401": {
            description: "Authentication required",
          }
        },
      },

      get: {
        summary: "Get all labels",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Labels retrieved",
          },
          "401": {
            description: "Authentication required"
          }
        },
      },

    },
  },
};

export async function GET() {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>FundooNotes API Docs</title>
        <link
          rel="stylesheet"
          href="https://unpkg.com/swagger-ui-dist/swagger-ui.css"
        />
      </head>

      <body>
        <div id="swagger-ui"></div>

        <script src="https://unpkg.com/swagger-ui-dist/swagger-ui-bundle.js"></script>

        <script>
          window.onload = () => {
            SwaggerUIBundle({
              spec: ${JSON.stringify(swaggerSpec)},
              dom_id: "#swagger-ui"
            });
          };
        </script>
      </body>
    </html>
  `;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html",
    },
  });
}