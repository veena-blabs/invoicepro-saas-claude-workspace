import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import router from '@api/router';
import { errorHandler } from '@api/middleware/error-handler';

export const app = express();

app.use(express.json());

app.use((req, _res, next) => {
  req.id = uuidv4();
  next();
});

app.use('/api/v1', router);
app.use(errorHandler);
