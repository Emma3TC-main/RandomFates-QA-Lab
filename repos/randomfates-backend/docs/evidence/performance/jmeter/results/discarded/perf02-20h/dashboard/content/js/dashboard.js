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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6840909090909091, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "Create one participant"], "isController": false}, {"data": [1.0, 500, 1500, "Register user transaction"], "isController": true}, {"data": [1.0, 500, 1500, "Register unique test user"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Publish raffle"], "isController": false}, {"data": [0.19166666666666668, 500, 1500, "PERF-02 create and execute one raffle"], "isController": true}, {"data": [1.0, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Execute raffle"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get execution"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get result"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 580, 160, 27.586206896551722, 41.44827586206897, 6, 444, 25.0, 90.89999999999998, 140.89999999999986, 323.8999999999994, 18.013541213739984, 28.8314928334058, 10.87842946378657], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Create one participant", 200, 0, 0.0, 40.81499999999999, 17, 444, 27.0, 69.60000000000002, 93.79999999999995, 407.7800000000011, 7.114905727499111, 9.294401458555674, 4.6743679962646745], "isController": false}, {"data": ["Register user transaction", 20, 0, 0.0, 121.4, 78, 292, 102.5, 242.70000000000022, 290.0, 292.0, 0.699765578531192, 1.2238380611245232, 0.23439413421503796], "isController": true}, {"data": ["Register unique test user", 20, 0, 0.0, 121.4, 78, 292, 102.5, 242.70000000000022, 290.0, 292.0, 0.7073136228603764, 1.2370390304498515, 0.23692243421983308], "isController": false}, {"data": ["Publish raffle", 60, 40, 66.66666666666667, 34.616666666666674, 10, 236, 25.0, 63.9, 83.89999999999999, 236.0, 2.0879006159306814, 2.672200147023002, 1.2498858179350663], "isController": false}, {"data": ["PERF-02 create and execute one raffle", 60, 40, 66.66666666666667, 360.2, 73, 1376, 190.0, 835.2, 968.9999999999998, 1376.0, 1.991172468721999, 29.646496884644744, 11.40160133823383], "isController": true}, {"data": ["Create raffle", 60, 0, 0.0, 49.70000000000002, 21, 332, 34.0, 86.29999999999998, 164.84999999999982, 332.0, 2.0013342228152102, 2.9196547698465642, 1.2293351817878586], "isController": false}, {"data": ["Create prize", 60, 0, 0.0, 17.71666666666666, 8, 101, 12.0, 32.0, 58.249999999999936, 101.0, 2.0800110933924985, 2.4881591035152186, 1.2796943250364001], "isController": false}, {"data": ["Execute raffle", 60, 40, 66.66666666666667, 87.89999999999998, 16, 399, 42.5, 209.9, 320.29999999999984, 399.0, 2.0874647740319383, 4.087204384545803, 1.2557405281285878], "isController": false}, {"data": ["Get execution", 60, 40, 66.66666666666667, 17.333333333333332, 7, 97, 11.0, 35.8, 57.29999999999994, 97.0, 2.084056964223689, 5.098273597603335, 1.1560003473428273], "isController": false}, {"data": ["Get result", 60, 40, 66.66666666666667, 16.88333333333333, 6, 131, 11.0, 32.19999999999999, 44.74999999999998, 131.0, 2.082176568573015, 4.571028248195447, 1.148857188714603], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["500/Internal Server Error", 80, 50.0, 13.793103448275861], "isController": false}, {"data": ["409/Conflict", 80, 50.0, 13.793103448275861], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 580, 160, "500/Internal Server Error", 80, "409/Conflict", 80, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Publish raffle", 60, 40, "409/Conflict", 40, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Execute raffle", 60, 40, "409/Conflict", 40, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get execution", 60, 40, "500/Internal Server Error", 40, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get result", 60, 40, "500/Internal Server Error", 40, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
