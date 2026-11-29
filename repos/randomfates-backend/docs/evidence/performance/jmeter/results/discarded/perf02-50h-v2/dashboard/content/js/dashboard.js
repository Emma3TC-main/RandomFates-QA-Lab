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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.5596969696969697, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.793, 500, 1500, "Create one participant"], "isController": false}, {"data": [0.96, 500, 1500, "Register user transaction"], "isController": true}, {"data": [0.96, 500, 1500, "Register unique test user"], "isController": false}, {"data": [0.3233333333333333, 500, 1500, "Publish raffle"], "isController": false}, {"data": [0.0, 500, 1500, "PERF-02 create and execute one raffle"], "isController": true}, {"data": [0.87, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [0.03666666666666667, 500, 1500, "Execute raffle"], "isController": false}, {"data": [0.31, 500, 1500, "Get execution"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get result"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1450, 400, 27.586206896551722, 358.57241379310324, 8, 2548, 268.5, 658.9000000000001, 783.45, 2298.3500000000004, 66.63296723496164, 106.66695866458343, 40.24589934400993], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Create one participant", 500, 0, 0.0, 430.7700000000003, 31, 897, 368.0, 712.0, 780.0, 834.98, 35.468539405547276, 46.34304118340782, 23.311558975313897], "isController": false}, {"data": ["Register user transaction", 50, 0, 0.0, 347.6599999999999, 144, 654, 340.5, 497.9, 627.9999999999998, 654.0, 4.88997555012225, 8.552299816625917, 1.637950794621027], "isController": true}, {"data": ["Register unique test user", 50, 0, 0.0, 347.6599999999999, 144, 654, 340.5, 497.9, 627.9999999999998, 654.0, 5.036768409388537, 8.809032499748161, 1.687120668379168], "isController": false}, {"data": ["Publish raffle", 150, 100, 66.66666666666667, 246.68000000000004, 11, 654, 229.0, 432.4000000000001, 494.45, 623.4000000000005, 10.561149053016969, 13.517308183130325, 6.322250360839259], "isController": false}, {"data": ["PERF-02 create and execute one raffle", 150, 100, 66.66666666666667, 3350.313333333334, 285, 9692, 1680.5, 8718.5, 9097.699999999999, 9689.96, 8.269474612712939, 123.14529036192734, 47.358893475384534], "isController": true}, {"data": ["Create raffle", 150, 0, 0.0, 360.15333333333325, 38, 748, 357.0, 594.4000000000001, 642.45, 735.2500000000002, 8.494733265375467, 12.393130061445236, 5.2179562733605165], "isController": false}, {"data": ["Create prize", 150, 0, 0.0, 145.42666666666665, 9, 379, 140.5, 243.8, 275.29999999999984, 347.38000000000056, 10.484378276368211, 12.541596224750123, 6.450349916124973], "isController": false}, {"data": ["Execute raffle", 150, 100, 66.66666666666667, 861.6466666666669, 23, 2548, 526.0, 2290.8, 2441.8999999999996, 2543.41, 10.542592071970763, 20.647899937623, 6.342028043294912], "isController": false}, {"data": ["Get execution", 150, 100, 66.66666666666667, 166.74666666666667, 9, 620, 102.5, 427.20000000000005, 496.4999999999999, 579.2000000000007, 12.286018510934555, 30.061391698746828, 6.814900892784012], "isController": false}, {"data": ["Get result", 150, 100, 66.66666666666667, 133.76000000000008, 8, 446, 109.0, 290.6000000000001, 331.79999999999995, 432.23000000000025, 12.647554806070826, 27.772334132588533, 6.978387173271501], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["500/Internal Server Error", 200, 50.0, 13.793103448275861], "isController": false}, {"data": ["409/Conflict", 200, 50.0, 13.793103448275861], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1450, 400, "500/Internal Server Error", 200, "409/Conflict", 200, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Publish raffle", 150, 100, "409/Conflict", 100, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Execute raffle", 150, 100, "409/Conflict", 100, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get execution", 150, 100, "500/Internal Server Error", 100, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get result", 150, 100, "500/Internal Server Error", 100, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
