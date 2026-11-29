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

    var data = {"OkPercent": 72.41379310344827, "KoPercent": 27.586206896551722};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6924242424242424, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "Create one participant"], "isController": false}, {"data": [1.0, 500, 1500, "Register user transaction"], "isController": true}, {"data": [1.0, 500, 1500, "Register unique test user"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Publish raffle"], "isController": false}, {"data": [0.2833333333333333, 500, 1500, "PERF-02 create and execute one raffle"], "isController": true}, {"data": [1.0, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Execute raffle"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get execution"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get result"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 290, 80, 27.586206896551722, 28.482758620689644, 6, 225, 20.0, 52.900000000000034, 98.44999999999999, 221.26999999999992, 9.510067554272972, 15.219054363153408, 5.741716095789336], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Create one participant", 100, 0, 0.0, 25.319999999999993, 16, 89, 21.0, 42.60000000000002, 50.799999999999955, 88.88999999999994, 3.7568562626793898, 4.906219475542866, 2.4665375638665568], "isController": false}, {"data": ["Register user transaction", 10, 0, 0.0, 107.19999999999999, 77, 224, 94.0, 215.3, 224.0, 224.0, 0.36882676206985576, 0.6450506329989304, 0.12354255799800834], "isController": true}, {"data": ["Register unique test user", 10, 0, 0.0, 107.19999999999999, 77, 224, 94.0, 215.3, 224.0, 224.0, 0.37109882361672913, 0.649024300014844, 0.12430360986380673], "isController": false}, {"data": ["Publish raffle", 30, 20, 66.66666666666667, 29.866666666666664, 10, 91, 25.0, 63.90000000000002, 80.54999999999998, 91.0, 1.0999083409715857, 1.4076821723189734, 0.6584412236480294], "isController": false}, {"data": ["PERF-02 create and execute one raffle", 30, 20, 66.66666666666667, 239.59999999999997, 75, 674, 108.5, 546.1000000000001, 621.1999999999999, 674.0, 1.0608203677510608, 15.792099927068598, 6.07278222241867], "isController": true}, {"data": ["Create raffle", 30, 0, 0.0, 36.63333333333333, 20, 225, 29.0, 48.10000000000002, 128.7499999999999, 225.0, 1.0665149845355326, 1.555993980856056, 0.6551151613992676], "isController": false}, {"data": ["Create prize", 30, 0, 0.0, 12.200000000000003, 7, 52, 10.0, 13.900000000000002, 38.249999999999986, 52.0, 1.103549751701306, 1.3200926521979033, 0.6789417417693582], "isController": false}, {"data": ["Execute raffle", 30, 20, 66.66666666666667, 54.56666666666667, 15, 221, 22.5, 116.9, 167.09999999999994, 221.0, 1.099545521184577, 2.152453418212139, 0.6614453525875972], "isController": false}, {"data": ["Get execution", 30, 20, 66.66666666666667, 12.299999999999995, 7, 49, 9.5, 15.900000000000002, 42.39999999999999, 49.0, 1.1090983030795964, 2.7128501169174464, 0.6152029649894636], "isController": false}, {"data": ["Get result", 30, 20, 66.66666666666667, 9.633333333333336, 6, 24, 8.5, 12.900000000000002, 19.599999999999994, 24.0, 1.1088523378303454, 2.4339164433561264, 0.6118179403067825], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["500/Internal Server Error", 40, 50.0, 13.793103448275861], "isController": false}, {"data": ["409/Conflict", 40, 50.0, 13.793103448275861], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 290, 80, "500/Internal Server Error", 40, "409/Conflict", 40, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Publish raffle", 30, 20, "409/Conflict", 20, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Execute raffle", 30, 20, "409/Conflict", 20, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get execution", 30, 20, "500/Internal Server Error", 20, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get result", 30, 20, "500/Internal Server Error", 20, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
