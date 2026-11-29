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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9998319779555077, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9990534784666352, 500, 1500, "Read flow transaction"], "isController": true}, {"data": [1.0, 500, 1500, "List raffles"], "isController": false}, {"data": [1.0, 500, 1500, "Create one participant"], "isController": false}, {"data": [1.0, 500, 1500, "Register unique test user"], "isController": false}, {"data": [1.0, 500, 1500, "Publish raffle"], "isController": false}, {"data": [1.0, 500, 1500, "List raffle participants"], "isController": false}, {"data": [1.0, 500, 1500, "Execute raffle once for public result"], "isController": false}, {"data": [1.0, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Read API health"], "isController": false}, {"data": [1.0, 500, 1500, "Read public raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [1.0, 500, 1500, "Read database health"], "isController": false}, {"data": [0.95, 500, 1500, "One-time fixture transaction"], "isController": true}, {"data": [1.0, 500, 1500, "Read public result by hash"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 12766, 0, 0.0, 6.469841767194074, 0, 677, 6.0, 10.0, 11.0, 20.329999999999927, 85.24533240738268, 136.66561669482357, 48.06273934767221], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Read flow transaction", 2113, 0, 0.0, 37.275437766209194, 17, 677, 34.0, 42.0, 47.0, 74.0, 14.25641302441065, 136.57597581664012, 48.0147226413328], "isController": true}, {"data": ["List raffles", 2111, 0, 0.0, 8.30364756039791, 5, 98, 8.0, 10.0, 12.0, 17.0, 14.277211919544428, 28.637161319898144, 7.6126540117883374], "isController": false}, {"data": ["Create one participant", 50, 0, 0.0, 22.140000000000004, 16, 103, 20.0, 25.9, 27.89999999999999, 103.0, 1.8266842028350139, 2.3816108842978227, 1.1953721526559988], "isController": false}, {"data": ["Register unique test user", 10, 0, 0.0, 91.2, 75, 173, 80.0, 165.50000000000003, 173.0, 173.0, 0.37074111148185224, 0.6484348932265599, 0.12418379027175323], "isController": false}, {"data": ["Publish raffle", 10, 0, 0.0, 25.500000000000004, 20, 42, 23.5, 40.50000000000001, 42.0, 42.0, 0.3715676438895701, 0.6313384214877569, 0.22243258369561178], "isController": false}, {"data": ["List raffle participants", 2110, 0, 0.0, 7.771090047393362, 5, 31, 7.0, 10.0, 11.0, 17.0, 14.281363159497783, 35.555315693847504, 8.312199651426443], "isController": false}, {"data": ["Execute raffle once for public result", 10, 0, 0.0, 96.6, 83, 127, 92.5, 125.60000000000001, 127.0, 127.0, 0.37149862545508583, 1.392031470577309, 0.22347964187532507], "isController": false}, {"data": ["Create raffle", 10, 0, 0.0, 23.8, 21, 31, 22.0, 30.700000000000003, 31.0, 31.0, 0.37151242709068616, 0.5412326550135602, 0.22747880057212913], "isController": false}, {"data": ["Read API health", 2113, 0, 0.0, 1.0354945575011838, 0, 6, 1.0, 2.0, 2.0, 3.0, 14.274037194911877, 15.750732479598867, 7.597021749245091], "isController": false}, {"data": ["Read public raffle", 2108, 0, 0.0, 6.433111954459203, 4, 54, 6.0, 8.0, 10.0, 15.0, 14.277006434134778, 20.45263820690823, 8.393318235692515], "isController": false}, {"data": ["Create prize", 10, 0, 0.0, 17.2, 7, 85, 9.5, 77.80000000000003, 85.0, 85.0, 0.37206533467276853, 0.44502502139375677, 0.2289073836365666], "isController": false}, {"data": ["Read database health", 2111, 0, 0.0, 3.2652771198484127, 2, 56, 3.0, 4.0, 6.0, 8.0, 14.284167647815083, 15.496865241379426, 7.644261592776041], "isController": false}, {"data": ["One-time fixture transaction", 10, 0, 0.0, 365.0, 305, 519, 328.5, 516.6, 519.0, 519.0, 0.3633985027981685, 5.947775944381859, 2.1929893047278144], "isController": true}, {"data": ["Read public result by hash", 2103, 0, 0.0, 8.818354731336171, 5, 62, 8.0, 11.0, 13.0, 21.0, 14.256950517602554, 21.107267631790354, 8.60429240222498], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 12766, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
