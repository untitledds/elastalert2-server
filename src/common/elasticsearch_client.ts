import elasticsearch, { Client as ESClient } from 'elasticsearch';
import opensearch, { Client as OSClient } from '@opensearch-project/opensearch';
import config from './config';
import fs from 'fs';

type AnyClient = ESClient | OSClient;

export function getClient(): AnyClient {
  let scheme = 'http';
  let ssl_body = {
    rejectUnauthorized: false,
    ca: '',
    cert: '',
    key: ''
  };

  if (config.get().es_ssl) {
    scheme = 'https';
    ssl_body.rejectUnauthorized = config.get().ea_verify_certs;

    if (config.get().es_ca_certs) {
      ssl_body.ca = fs.readFileSync(config.get().es_ca_certs, 'utf8');
    }
    if (config.get().es_client_cert) {
      ssl_body.cert = fs.readFileSync(config.get().es_client_cert, 'utf8');
    }
    if (config.get().es_client_key) {
      ssl_body.key = fs.readFileSync(config.get().es_client_key, 'utf8');
    }
  }

  let auth = '';

  if (config.get().es_username && config.get().es_password) {
    auth = `${config.get().es_username}:${config.get().es_password}@`;
  }

  const clientType = config.get().client_type || 'elasticsearch';

  if (clientType === 'opensearch') {
    const client = new opensearch.Client({
      node: `${scheme}://${auth}${config.get().es_host}:${config.get().es_port}`,
      ssl: ssl_body.ca || ssl_body.cert || ssl_body.key ? ssl_body : undefined,
      auth: (config.get().es_username && config.get().es_password) ? {
        username: config.get().es_username,
        password: config.get().es_password
      } : undefined
    });
    return client;
  } else {
    const client = new elasticsearch.Client({
      hosts: [`${scheme}://${auth}${config.get().es_host}:${config.get().es_port}`],
      ssl: ssl_body
    });
    return client;
  }
}
