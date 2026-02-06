import logger from 'jet-logger';

import EnvVars from './common/constants/env';
import server from './server';

const SERVER_START_MESSAGE =
  'Express server started on port: ' + EnvVars.Port.toString();

  export const API_PATH = '/api/'

server.listen(EnvVars.Port, (err) => {
  if (!!err) {
    logger.err(err.message);
  } else {
    logger.info(SERVER_START_MESSAGE);
  }
});

