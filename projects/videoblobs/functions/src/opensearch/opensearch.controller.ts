import { Controller, Get } from '@nestjs/common';

import { OpenSearchService } from './opensearch.service';

@Controller('api/opensearch')
export class OpenSearchController {
  constructor(private opensearch: OpenSearchService) {}

  @Get('results')
  public results() {
    // Return JSON https://videoblobs.com/api/opensearch/results?search={searchTerms}
    // Return RSS https://videoblobs.com/api/opensearch/results?search={searchTerms}&format=rss
    // Use @Query() NestJS parameter
  }

  @Get('suggestions')
  public suggestions() {
    // Return JSON https://videoblobs.com/api/opensearch/suggestions?search={searchTerms}"
    // Use @Query() NestJS parameter
  }
}
