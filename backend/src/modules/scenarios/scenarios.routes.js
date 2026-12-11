import express from 'express';
import { scenariosController } from './scenarios.controller.js';
import { validate, validateParams, validateQuery } from '../../middleware/validation.js';
import { createScenarioSchema, scenarioParamsSchema, listScenariosQuerySchema } from './scenarios.validation.js';

const router = express.Router();

router.get('/', validateQuery(listScenariosQuerySchema), scenariosController.list);
router.get('/predefined', scenariosController.getPredefined);
router.get('/:id', validateParams(scenarioParamsSchema), scenariosController.get);
router.post('/', validate(createScenarioSchema), scenariosController.create);
router.put('/:id', validateParams(scenarioParamsSchema), validate(createScenarioSchema.partial()), scenariosController.update);
router.delete('/:id', validateParams(scenarioParamsSchema), scenariosController.delete);

export default router;