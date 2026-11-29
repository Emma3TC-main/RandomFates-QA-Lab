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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6651515151515152, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "Create one participant"], "isController": false}, {"data": [0.8, 500, 1500, "Register user transaction"], "isController": true}, {"data": [0.8, 500, 1500, "Register unique test user"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Publish raffle"], "isController": false}, {"data": [0.13333333333333333, 500, 1500, "PERF-02 create and execute one raffle"], "isController": true}, {"data": [1.0, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [0.31666666666666665, 500, 1500, "Execute raffle"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get execution"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get result"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 290, 80, 27.586206896551722, 90.75517241379313, 7, 1172, 43.5, 235.80000000000007, 361.34999999999997, 804.9999999999925, 32.362459546925564, 51.79410256946769, 19.538878543131347], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Create one participant", 100, 0, 0.0, 79.73999999999997, 17, 363, 56.5, 227.90000000000046, 328.1999999999998, 362.96999999999997, 37.86444528587656, 49.44822924555093, 24.85963531806134], "isController": false}, {"data": ["Register user transaction", 10, 0, 0.0, 532.9, 197, 1172, 346.5, 1162.6000000000001, 1172.0, 1172.0, 3.229974160206718, 5.648985081556847, 1.0819151728036176], "isController": true}, {"data": ["Register unique test user", 10, 0, 0.0, 532.9, 197, 1172, 346.5, 1162.6000000000001, 1172.0, 1172.0, 3.471017007983339, 6.0705511324193, 1.1626551110725443], "isController": false}, {"data": ["Publish raffle", 30, 20, 66.66666666666667, 62.7, 13, 204, 48.5, 137.90000000000003, 177.59999999999997, 204.0, 8.55188141391106, 10.945684417759407, 5.119436822976055], "isController": false}, {"data": ["PERF-02 create and execute one raffle", 30, 20, 66.66666666666667, 699.6666666666666, 168, 1944, 381.0, 1490.2, 1709.6999999999998, 1944.0, 5.726283641916396, 85.25247095104028, 32.78073702042374], "isController": true}, {"data": ["Create raffle", 30, 0, 0.0, 110.63333333333334, 28, 295, 92.5, 170.90000000000003, 279.59999999999997, 295.0, 5.641218503196691, 8.230266018710042, 3.4651625376081236], "isController": false}, {"data": ["Create prize", 30, 0, 0.0, 24.0, 9, 71, 19.5, 39.800000000000004, 57.249999999999986, 71.0, 8.831321754489256, 10.564238666470416, 5.433332720047101], "isController": false}, {"data": ["Execute raffle", 30, 20, 66.66666666666667, 188.13333333333335, 28, 697, 107.0, 443.8, 559.4999999999998, 697.0, 8.710801393728223, 17.056384291521486, 5.240091463414634], "isController": false}, {"data": ["Get execution", 30, 20, 66.66666666666667, 24.233333333333338, 7, 182, 16.0, 41.900000000000006, 105.5499999999999, 182.0, 9.72762645914397, 23.797536174610894, 5.3957928015564205], "isController": false}, {"data": ["Get result", 30, 20, 66.66666666666667, 24.16666666666667, 7, 89, 18.5, 48.800000000000026, 73.04999999999998, 89.0, 9.718172983479105, 21.334110281017168, 5.362077866861029], "isController": false}]}, function(index, item){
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
