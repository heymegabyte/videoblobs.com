#/bin/bash
cp -rf ./src/environments ../../scripts/prebuild/src
cp ./src/app/constants.ts ../../scripts/prebuild/src/constants.ts
cp ./functions/src/app.config.ts ../../scripts/prebuild/src/app.config.ts
cp ./functions/src/meta/constants/meta-default.constant.ts ../../scripts/prebuild/src/meta-default.constant.ts
cp -rf ./functions/src/assets ../../scripts/prebuild/build
sed -i 's/@appconfig/.\/app.config/g' ./../../scripts/prebuild/src/meta-default.constant.ts
