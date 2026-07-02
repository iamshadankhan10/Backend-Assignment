const swaggerJsDoc = require('swagger-jsdoc');

const swaggerOptions = {
  swaggerDefinition: {
    openapi: '3.0.0',
    info: {
      title: 'Scalable REST Task Management API',
      version: '1.0.0',
      description: 'API Documentation for standard user registration/login and CRUD tasks with role-based access control.',
      contact: {
        name: 'Developer Support',
      },
      servers: [
        {
          url: 'http://localhost:5001/api/v1',
          description: 'Development Server (V1)',
        },
      ],
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  // Paths to files containing OpenAPI JSDoc markup
  apis: [
    './src/modules/auth/auth.routes.js',
    './src/modules/task/task.routes.js',
    './src/modules/admin/admin.routes.js',
  ],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

module.exports = swaggerDocs;
