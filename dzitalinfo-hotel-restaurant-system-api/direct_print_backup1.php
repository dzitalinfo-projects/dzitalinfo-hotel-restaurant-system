<!DOCTYPE html>
<html>
<head>
  <title>Dzitalinfo Restaurant</title>
</head>
<body>

<button onclick="printBill()" style="display:none;">Print</button>

<script>

const PRINTER_IP = "<?php echo $_GET['printer_ip'] ?? '192.168.29.15'; ?>";

function printBill() {

  // 1️⃣ Call Dzital API
  fetch("https://dzitalinventory.com/dzitalinfo-restaurant-api/api?key=dzital_key&pswd=Hibujji@123&transac=get&table=get_kot_by_order_ref&order_ref=<?php echo $_GET['order_ref'];?>&client_code=<?php echo $_GET['client_code'];?>")
    .then(res => res.json())
    .then(data => {

      // Assume API returns array of items
      const itemsData = data.data || data; // adjust if needed

      if (!itemsData.length) {
        console.error("No items found");
        return;
      }

      // 2️⃣ Prepare mapped items
      const items = itemsData.map(item => ({
        name: item.item_name,
        qty: Number(item.item_qty),
        price: Number(item.item_price),
        group_name: item.course_name,
        table_name: item.table_name,
        day_srno: item.day_srno,
        remark_prod: item.remark_prod,
      }));

      // 3️⃣ Calculate total (sum of total_amount)
      const total = itemsData.reduce(
        (sum, item) => sum + Number(item.total_amount),
        0
      );

      // 4️⃣ Build final payload
     const payload = {
  hotel_name: itemsData[0].branch,
  bill_no: itemsData[0].order_ref,
  table: itemsData[0].table_name || "NA",
  date: `${itemsData[0].kot_date} ${itemsData[0].kot_time}`,
  items,
  total
};


      // 5️⃣ Send to Wheels App API
      return fetch(`http://${PRINTER_IP}:3001/app`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

    })
    .then(res => res.text())
    .then(response => {
      console.log("Wheels App Response:", response);
	  // 6️⃣ Trigger print dialog
      window.print();
    })
    .catch(error => {
      console.error("Error:", error);
	//  window.close();
    });
}

/*
=====================================
AUTO PRINT ON PAGE LOAD
=====================================
*/
window.onload = () => {
  printBill();
};

/*
=====================================
AUTO CLOSE AFTER PRINT / CANCEL
=====================================
*/
window.onafterprint = () => {
  //window.close();
};
</script>

</body>
</html>
