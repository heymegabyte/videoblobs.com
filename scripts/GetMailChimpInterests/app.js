var Mailchimp = require('mailchimp-api-v3')

var mailchimp = new Mailchimp('***REDACTED-SECRET***');


mailchimp.get({
  path: '/lists/2024e67058/segments?count=50'
}, function (err, result) {
  console.log(result);
});
