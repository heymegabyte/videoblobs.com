#!/bin/bash
# Only run this once per site
copy_function_base() {
    ln -s ../../shared/functions/nest-cli.json nest-cli.json
    ln -s ../../shared/functions/nodemon.json nodemon.json
    ln -s ../../shared/functions/nodemon-debug.json nodemon-debug.json
    ln -s ../../shared/functions/tsconfig.build.json tsconfig.build.json
    ln -s ../../shared/functions/tsconfig.json tsconfig.json
    ln -s ../../shared/functions/tslint.json tslint.json
}
link_function_src() {
    #ln -s ../../../shared/functions/src/algolia algolia
    ln -s ../../../shared/functions/src/comment comment
    #ln -s ../../../shared/functions//src/email email
    #ln -s ../../../shared/functions/src/meta meta
    #ln -s ../../../shared/functions/src/opensearch opensearch
    #ln -s ../../../shared/functions/src/push push
    #ln -s ../../../shared/functions/src/rss rss
    #ln -s ../../../shared/functions/src/shared shared
    #ln -s ../../../shared/functions/src/sitemap sitemap
    #ln -s ../../../shared/functions/src/social social
    #ln -s ../../../shared/functions/src/template template
    #ln -s ../../../shared/functions/src/user user
    #ln -s ../../../shared/functions/src/views views
    #ln -s ../../../shared/functions/src/app.controller.ts app.controller.ts
    #ln -s ../../../shared/functions/src/app.service.ts app.service.ts
    #ln -s ../../../shared/functions/src/main.ts main.ts
}
cd projects/videoblobs/functions
#copy_function_base
cd src
link_function_src