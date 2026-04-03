import { Injectable } from '@nestjs/common';
import * as algoliasearch from 'algoliasearch';

import { AppConfig } from '../app.config';

@Injectable()
export class AlgoliaService {
  private client;
  private index;

  constructor() {
    this.client = algoliasearch(AppConfig.algolia.id, AppConfig.algolia.apiKey);
    this.index = this.client.initIndex(AppConfig.algolia.index);
  }

  public async addItem(item) {
    item.objectID = item.id;
    await this.index.saveObject(item);
  }
}
