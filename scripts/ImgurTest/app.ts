import * as imgur from 'imgur';

var query = '#funny';
var optionalParams = {sort: 'top', dateRange: 'week', page: 1};
imgur.setAPIUrl('https://api.imgur.com/3/');
imgur.search(query, optionalParams)
    .then(function(json) {
        console.log(json.data);
        console.log(json.data[0].tags);
        console.log(json.data[0].images);
        console.log('yo');
    })
    .catch(function (err) {
        console.error(err);
    });

    var kittenPic = 'mbgq7nd';
imgur.getInfo(kittenPic)
    .then(function(json) {
        console.log(json);
    })
    .catch(function (err) {
        console.error(err.message);
    });