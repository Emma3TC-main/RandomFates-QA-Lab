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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6878787878787879, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "Create one participant"], "isController": false}, {"data": [1.0, 500, 1500, "Register user transaction"], "isController": true}, {"data": [1.0, 500, 1500, "Register unique test user"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Publish raffle"], "isController": false}, {"data": [0.23333333333333334, 500, 1500, "PERF-02 create and execute one raffle"], "isController": true}, {"data": [1.0, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Execute raffle"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get execution"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "Get result"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 145, 40, 27.586206896551722, 29.91034482758622, 7, 209, 22.0, 45.0, 122.09999999999997, 198.41999999999982, 5.268703898840885, 8.43148754587406, 3.180809654445696], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Create one participant", 50, 0, 0.0, 26.000000000000004, 19, 153, 23.0, 27.9, 30.449999999999996, 153.0, 2.0995171110644555, 2.741510077682133, 1.3782181660718034], "isController": false}, {"data": ["Register user transaction", 5, 0, 0.0, 129.6, 96, 209, 115.0, 209.0, 209.0, 209.0, 0.20727966171959206, 0.3625369864646381, 0.06943058981427742], "isController": true}, {"data": ["Register unique test user", 5, 0, 0.0, 129.6, 96, 209, 115.0, 209.0, 209.0, 209.0, 0.20809922170891082, 0.3639704160943938, 0.06970511039663711], "isController": false}, {"data": ["Publish raffle", 15, 10, 66.66666666666667, 29.999999999999996, 10, 60, 30.0, 52.2, 60.0, 60.0, 0.6179196704428424, 0.7908647657054584, 0.3699069902162719], "isController": false}, {"data": ["PERF-02 create and execute one raffle", 15, 10, 66.66666666666667, 245.93333333333337, 87, 607, 115.0, 585.4, 607.0, 607.0, 0.5829317581221826, 8.677827279748952, 3.336866851099798], "isController": true}, {"data": ["Create raffle", 15, 0, 0.0, 30.466666666666665, 23, 40, 31.0, 37.6, 40.0, 40.0, 0.5880047040376323, 0.8578513940611524, 0.3611864832418659], "isController": false}, {"data": ["Create prize", 15, 0, 0.0, 10.733333333333334, 9, 14, 11.0, 13.4, 14.0, 14.0, 0.6174364040503828, 0.7386324169548036, 0.37986810014818473], "isController": false}, {"data": ["Execute raffle", 15, 10, 66.66666666666667, 64.0, 16, 186, 31.0, 157.8, 186.0, 186.0, 0.6202447899437644, 1.214161480731062, 0.3731160064505458], "isController": false}, {"data": ["Get execution", 15, 10, 66.66666666666667, 14.4, 8, 34, 10.0, 29.200000000000003, 34.0, 34.0, 0.6239860227130912, 1.5263283102458505, 0.34611724697366775], "isController": false}, {"data": ["Get result", 15, 10, 66.66666666666667, 9.666666666666668, 7, 16, 9.0, 13.600000000000001, 16.0, 16.0, 0.6207324643078833, 1.3626209135112768, 0.342493986654252], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["500/Internal Server Error", 20, 50.0, 13.793103448275861], "isController": false}, {"data": ["409/Conflict", 20, 50.0, 13.793103448275861], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 145, 40, "500/Internal Server Error", 20, "409/Conflict", 20, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Publish raffle", 15, 10, "409/Conflict", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["Execute raffle", 15, 10, "409/Conflict", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get execution", 15, 10, "500/Internal Server Error", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Get result", 15, 10, "500/Internal Server Error", 10, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
