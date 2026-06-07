/* =========================
   PERFORMANCE CHART
========================= */

let performanceChart = null;


/* =========================
   CREATE / UPDATE CHART
========================= */

function updateChart(
    wpm,
    accuracy
){

    const ctx =
    document
    .getElementById(
        "performanceChart"
    );

    if(performanceChart){

        performanceChart.destroy();

    }

    performanceChart =
    new Chart(ctx,{

        type:"bar",

        data:{

            labels:[
                "WPM",
                "Accuracy"
            ],

            datasets:[{

                label:"Performance",

                data:[
                    wpm,
                    accuracy
                ],

                backgroundColor:[
                    "#2563eb",
                    "#22c55e"
                ],

                borderWidth:1

            }]

        },

        options:{

            responsive:true,

            maintainAspectRatio:false,

            scales:{

                y:{ beginAtZero:true }

            },

            plugins:{

                legend:{

                    display:false

                }

            }

        }

    });

}


/* =========================
   RESET CHART
========================= */

function resetChart(){

    if(performanceChart){

        performanceChart.destroy();

        performanceChart = null;

    }

}