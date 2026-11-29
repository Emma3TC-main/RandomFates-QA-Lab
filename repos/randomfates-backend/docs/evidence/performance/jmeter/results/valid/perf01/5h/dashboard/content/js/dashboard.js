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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9999343056103008, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "Read flow transaction"], "isController": true}, {"data": [1.0, 500, 1500, "List raffles"], "isController": false}, {"data": [1.0, 500, 1500, "Create one participant"], "isController": false}, {"data": [1.0, 500, 1500, "Register unique test user"], "isController": false}, {"data": [1.0, 500, 1500, "Publish raffle"], "isController": false}, {"data": [1.0, 500, 1500, "List raffle participants"], "isController": false}, {"data": [1.0, 500, 1500, "Execute raffle once for public result"], "isController": false}, {"data": [1.0, 500, 1500, "Create raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Read API health"], "isController": false}, {"data": [1.0, 500, 1500, "Read public raffle"], "isController": false}, {"data": [1.0, 500, 1500, "Create prize"], "isController": false}, {"data": [1.0, 500, 1500, "Read database health"], "isController": false}, {"data": [0.9, 500, 1500, "One-time fixture transaction"], "isController": true}, {"data": [1.0, 500, 1500, "Read public result by hash"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 6529, 0, 0.0, 6.232654311533149, 0, 457, 7.0, 9.0, 10.0, 17.699999999999818, 43.6170994528656, 69.82798632706812, 24.564224095457917], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Read flow transaction", 1082, 0, 0.0, 35.756007393715336, 0, 457, 34.0, 39.0, 42.0, 58.68000000000029, 7.325610523963954, 70.0936708176485, 24.646571398890327], "isController": true}, {"data": ["List raffles", 1079, 0, 0.0, 8.163113994439296, 5, 31, 8.0, 10.0, 10.0, 14.0, 7.328569876113888, 14.699510169324604, 3.907616359724788], "isController": false}, {"data": ["Create one participant", 25, 0, 0.0, 23.400000000000002, 16, 76, 20.0, 32.20000000000004, 66.09999999999998, 76.0, 1.0413629358103886, 1.3575548928437537, 0.6813605146415629], "isController": false}, {"data": ["Register unique test user", 5, 0, 0.0, 112.2, 78, 240, 81.0, 240.0, 240.0, 240.0, 0.2098988287645355, 0.3671179710129717, 0.07030790846312077], "isController": false}, {"data": ["Publish raffle", 5, 0, 0.0, 30.6, 18, 61, 22.0, 61.0, 61.0, 61.0, 0.21383970575656489, 0.36336043751603797, 0.12801146448122486], "isController": false}, {"data": ["List raffle participants", 1079, 0, 0.0, 7.657089898053754, 5, 26, 7.0, 9.0, 10.0, 14.200000000000045, 7.332404607386769, 18.251727823128675, 4.2676886191430805], "isController": false}, {"data": ["Execute raffle once for public result", 5, 0, 0.0, 95.4, 79, 120, 92.0, 120.0, 120.0, 120.0, 0.2141235921373817, 0.802294334289752, 0.12880872339514368], "isController": false}, {"data": ["Create raffle", 5, 0, 0.0, 26.4, 21, 41, 23.0, 41.0, 41.0, 41.0, 0.21263927872756655, 0.3097805429743982, 0.13020002711150805], "isController": false}, {"data": ["Read API health", 1081, 0, 0.0, 1.0074005550416274, 0, 4, 1.0, 2.0, 2.0, 3.0, 7.334332955647979, 8.093007704102748, 3.903526817214989], "isController": false}, {"data": ["Read public raffle", 1077, 0, 0.0, 6.289693593314763, 4, 17, 6.0, 7.0, 8.0, 12.0, 7.3387618820483125, 10.513203872951518, 4.314389309563558], "isController": false}, {"data": ["Create prize", 5, 0, 0.0, 10.4, 9, 13, 10.0, 13.0, 13.0, 13.0, 0.21375742807062545, 0.2557156732290197, 0.13151091766063872], "isController": false}, {"data": ["Read database health", 1081, 0, 0.0, 3.1933395004625376, 2, 37, 3.0, 4.0, 5.0, 6.180000000000064, 7.331795984807379, 7.954162498304395, 3.9236564449945743], "isController": false}, {"data": ["One-time fixture transaction", 5, 0, 0.0, 392.0, 308, 638, 322.0, 638.0, 638.0, 638.0, 0.20565975649884832, 3.365911124136229, 1.2409879252015465], "isController": true}, {"data": ["Read public result by hash", 1077, 0, 0.0, 8.399257195914583, 6, 45, 8.0, 10.0, 11.0, 17.0, 7.332815883001756, 10.855472845772567, 4.425468960639732], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 6529, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
