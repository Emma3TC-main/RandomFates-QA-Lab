/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9998613768055671, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9993172063987514, 500, 1500, "Read flow transaction"], "isController": true}, {"data": [1.0, 500, 1500, "List raffles"], "isController": false}, {"data": [1.0, 500, 1500, "Create one participant"], "isController": false}, {"data": [1.0, 500, 1500, "Register unique test user"], "isController": false}, {"data": [1.0, 500, 1500, "Publish raffle"], "isController": false}, {"data": [1.0, 500, 1500, "List raffle participants"], "isController": false}, {"data": [1.0, 500, 1500, "Execute raffle once for public result"], "isController": false}, {"data": [1.0, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Read API health"], "isController": false}, {"data": [1.0, 500, 1500, "Read public raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [1.0, 500, 1500, "Read database health"], "isController": false}, {"data": [0.94, 500, 1500, "One-time fixture transaction"], "isController": true}, {"data": [1.0, 500, 1500, "Read public result by hash"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 30943, 0, 0.0, 8.657370002908571, 0, 718, 7.0, 14.0, 18.0, 32.0, 206.58001028126608, 330.9150034715963, 116.3597229941517], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Read flow transaction", 5126, 0, 0.0, 50.142411236831975, 0, 718, 44.0, 69.0, 82.0, 123.72999999999956, 34.556682127062885, 330.75765544523915, 116.25342049679443], "isController": true}, {"data": ["List raffles", 5115, 0, 0.0, 10.934701857282496, 5, 95, 9.0, 17.0, 21.0, 36.840000000000146, 34.51580034144663, 69.23154185968635, 18.403932603935406], "isController": false}, {"data": ["Create one participant", 125, 0, 0.0, 25.296000000000003, 16, 125, 22.0, 33.400000000000006, 41.69999999999999, 119.7999999999999, 4.302777873395064, 5.611965272279784, 2.817983352552408], "isController": false}, {"data": ["Register unique test user", 25, 0, 0.0, 98.35999999999999, 76, 205, 85.0, 160.00000000000009, 199.6, 205.0, 0.8662208516683413, 1.5150067348671217, 0.29015014855687604], "isController": false}, {"data": ["Publish raffle", 25, 0, 0.0, 27.439999999999998, 18, 71, 24.0, 46.00000000000006, 68.0, 71.0, 0.8655011251514627, 1.4706081227280594, 0.5181173727713346], "isController": false}, {"data": ["List raffle participants", 5110, 0, 0.0, 10.561643835616406, 5, 120, 9.0, 17.0, 21.0, 34.0, 34.50231590887608, 85.98645142668089, 20.081426056338028], "isController": false}, {"data": ["Execute raffle once for public result", 25, 0, 0.0, 119.43999999999998, 82, 210, 105.0, 204.60000000000002, 209.1, 210.0, 0.864334116996266, 3.2393622078550686, 0.5199509922555663], "isController": false}, {"data": ["Create raffle", 25, 0, 0.0, 28.400000000000002, 20, 41, 28.0, 36.60000000000001, 40.4, 41.0, 0.8761170492377782, 1.2764956960749956, 0.5364505760469599], "isController": false}, {"data": ["Read API health", 5121, 0, 0.0, 1.7635227494629957, 0, 23, 1.0, 4.0, 5.0, 9.0, 34.52763019498908, 38.099738269977614, 18.37652192995024], "isController": false}, {"data": ["Read public raffle", 5104, 0, 0.0, 8.676332288401245, 4, 95, 7.0, 14.0, 18.0, 30.949999999999818, 34.46901907816985, 49.378614089144016, 20.264013169002197], "isController": false}, {"data": ["Create prize", 25, 0, 0.0, 13.079999999999997, 7, 80, 10.0, 16.0, 60.799999999999955, 80.0, 0.8687191604698034, 1.0391374270275906, 0.5344658897421641], "isController": false}, {"data": ["Read database health", 5117, 0, 0.0, 4.634160641000584, 1, 44, 3.0, 8.0, 11.0, 19.0, 34.51718439070458, 37.44749111479308, 18.472086959087996], "isController": false}, {"data": ["One-time fixture transaction", 25, 0, 0.0, 413.20000000000005, 324, 616, 381.0, 582.0000000000001, 613.0, 616.0, 0.8500221005746149, 13.915227030277787, 5.131842412277719], "isController": true}, {"data": ["Read public result by hash", 5101, 0, 0.0, 12.339933346402692, 5, 139, 10.0, 20.0, 26.0, 45.0, 34.485789231726116, 51.07348723261851, 20.812712641803458], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 30943, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
