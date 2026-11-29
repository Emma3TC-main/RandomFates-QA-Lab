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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9132075471698113, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.996, 500, 1500, "Create one participant"], "isController": false}, {"data": [0.92, 500, 1500, "Register user transaction"], "isController": true}, {"data": [0.92, 500, 1500, "Register unique test user"], "isController": false}, {"data": [1.0, 500, 1500, "Publish raffle"], "isController": false}, {"data": [0.0, 500, 1500, "PERF-02 create and execute one raffle"], "isController": true}, {"data": [1.0, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [0.56, 500, 1500, "Execute raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Get execution"], "isController": false}, {"data": [1.0, 500, 1500, "Get result"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1225, 0, 0.0, 229.65469387755093, 7, 1122, 172.0, 410.8000000000002, 691.2000000000021, 1070.74, 61.42198154833534, 107.13665254901224, 38.60320616476133], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Create one participant", 750, 0, 0.0, 210.29733333333326, 18, 525, 181.0, 368.79999999999995, 425.1499999999995, 496.45000000000005, 45.47659471258792, 59.46425965998666, 29.934613183664805], "isController": false}, {"data": ["Register user transaction", 25, 0, 0.0, 301.84, 107, 986, 209.0, 884.2000000000003, 979.4, 986.0, 4.954419342053112, 8.665008484443122, 1.6595369475822432], "isController": true}, {"data": ["Register unique test user", 25, 0, 0.0, 301.84, 107, 986, 209.0, 884.2000000000003, 979.4, 986.0, 5.194265530853937, 9.084486352067318, 1.7398760518387701], "isController": false}, {"data": ["Publish raffle", 75, 0, 0.0, 189.62666666666672, 22, 432, 164.0, 340.4, 364.60000000000014, 432.0, 5.1964248596965295, 8.849755118478488, 3.110750428705051], "isController": false}, {"data": ["PERF-02 create and execute one raffle", 75, 0, 0.0, 3650.413333333332, 2025, 4608, 3666.0, 4275.2, 4345.6, 4608.0, 4.663309084126096, 130.13801937604927, 47.349892452434254], "isController": true}, {"data": ["Create raffle", 75, 0, 0.0, 206.43999999999997, 88, 469, 173.0, 380.0, 423.40000000000015, 469.0, 5.2973583839525356, 7.728418230858878, 3.25394377295522], "isController": false}, {"data": ["Create prize", 75, 0, 0.0, 98.54666666666668, 7, 235, 83.0, 215.0, 229.0, 235.0, 5.215214519157222, 6.2384287427856195, 3.2085792451846187], "isController": false}, {"data": ["Execute raffle", 75, 0, 0.0, 847.8133333333336, 102, 1122, 968.0, 1081.4, 1099.0, 1122.0, 5.217391304347826, 19.590896739130436, 3.1385869565217392], "isController": false}, {"data": ["Get execution", 75, 0, 0.0, 124.42666666666659, 11, 384, 101.0, 287.4000000000001, 311.60000000000014, 384.0, 5.673222390317701, 21.21408436554463, 3.2465901569591527], "isController": false}, {"data": ["Get result", 75, 0, 0.0, 80.58666666666667, 8, 239, 73.0, 158.80000000000018, 204.60000000000002, 239.0, 5.794190358467243, 17.25846374285383, 3.298840799791409], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1225, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
