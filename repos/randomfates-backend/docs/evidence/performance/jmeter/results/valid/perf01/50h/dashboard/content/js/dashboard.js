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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9328898721134614, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5784671532846716, 500, 1500, "Read flow transaction"], "isController": true}, {"data": [0.9941735002157963, 500, 1500, "List raffles"], "isController": false}, {"data": [0.946, 500, 1500, "Create one participant"], "isController": false}, {"data": [0.98, 500, 1500, "Register unique test user"], "isController": false}, {"data": [0.95, 500, 1500, "Publish raffle"], "isController": false}, {"data": [0.9953513513513513, 500, 1500, "List raffle participants"], "isController": false}, {"data": [0.8, 500, 1500, "Execute raffle once for public result"], "isController": false}, {"data": [0.97, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Read API health"], "isController": false}, {"data": [0.9968607923793029, 500, 1500, "Read public raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [0.9981704692208351, 500, 1500, "Read database health"], "isController": false}, {"data": [0.43, 500, 1500, "One-time fixture transaction"], "isController": true}, {"data": [0.9734503684438665, 500, 1500, "Read public result by hash"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 28340, 0, 0.0, 133.74562455892703, 0, 4630, 117.0, 292.0, 351.0, 493.9900000000016, 189.15906314869076, 303.5459359106033, 106.82486699753372], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Read flow transaction", 4658, 0, 0.0, 787.8353370545296, 0, 2833, 771.0, 1255.0, 1441.0, 2072.0499999999993, 31.597012596748048, 301.5214936359119, 105.99108398086406], "isController": true}, {"data": ["List raffles", 4634, 0, 0.0, 157.4967630556752, 7, 996, 138.0, 299.0, 370.25, 534.0, 31.559877955758964, 63.30284142761796, 16.827825550629292], "isController": false}, {"data": ["Create one participant", 250, 0, 0.0, 177.74399999999991, 19, 1851, 51.5, 412.80000000000007, 912.6999999999995, 1846.92, 7.141836880445651, 9.316024050135693, 4.678600601699757], "isController": false}, {"data": ["Register unique test user", 50, 0, 0.0, 193.22000000000006, 84, 629, 150.5, 388.6, 471.3499999999994, 629.0, 1.6779086546528408, 2.9346360196650894, 0.5620338560018793], "isController": false}, {"data": ["Publish raffle", 50, 0, 0.0, 142.78000000000003, 23, 901, 66.0, 537.4999999999998, 636.8499999999998, 901.0, 1.4165509816698303, 2.406836319304757, 0.8479938982066465], "isController": false}, {"data": ["List raffle participants", 4625, 0, 0.0, 154.35654054054035, 7, 1009, 136.0, 292.0, 351.0, 485.35999999999694, 31.499656057809528, 78.52997277408106, 18.333784189896953], "isController": false}, {"data": ["Execute raffle once for public result", 50, 0, 0.0, 623.38, 89, 4630, 214.0, 2150.1, 2604.05, 4630.0, 1.3366839544458107, 5.010763438686308, 0.8040989413463081], "isController": false}, {"data": ["Create raffle", 50, 0, 0.0, 145.01999999999998, 26, 1589, 60.0, 317.5, 569.1499999999982, 1589.0, 1.6267039724111005, 2.370094979178189, 0.9960384674821876], "isController": false}, {"data": ["Read API health", 4652, 0, 0.0, 21.632416165090305, 0, 203, 16.0, 44.0, 59.0, 93.41000000000076, 31.619371282922685, 34.89029975573492, 16.828669286321155], "isController": false}, {"data": ["Read public raffle", 4619, 0, 0.0, 148.81381251353108, 5, 1016, 129.0, 290.0, 353.0, 457.8000000000002, 31.481304780469184, 45.09882794928504, 18.50756394320552], "isController": false}, {"data": ["Create prize", 50, 0, 0.0, 70.72, 10, 434, 28.0, 192.5999999999999, 418.45, 434.0, 1.4422938240978451, 1.7252594776732915, 0.8873487394351977], "isController": false}, {"data": ["Read database health", 4646, 0, 0.0, 90.10934136891996, 2, 731, 73.0, 177.30000000000018, 224.0, 338.0, 31.587821759290737, 34.26952099849064, 16.904420238370435], "isController": false}, {"data": ["One-time fixture transaction", 50, 0, 0.0, 2063.8399999999997, 400, 9227, 871.5, 8112.7, 9115.4, 9227.0, 1.2985663827134843, 21.260194760609288, 7.840982227495845], "isController": true}, {"data": ["Read public result by hash", 4614, 0, 0.0, 217.60554833116643, 7, 1196, 195.0, 411.0, 506.25, 700.8500000000004, 31.476188202228027, 46.621724108379325, 18.996371395485276], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 28340, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
