<script>
const PRINTER_IP = "<?php echo $_GET['printer_ip'] ?? '192.168.29.15'; ?>";

function printBill() {
  fetch("https://dzitalinventory.com/dzitalinfo-restaurant-api/api?key=dzital_key&pswd=Hibujji@123&transac=get&table=get_kot_by_order_ref&order_ref=<?php echo $_GET['order_ref'];?>&client_code=<?php echo $_GET['client_code'];?>")
    .then(res => res.json())
    .then(data => {
      const itemsData = data.data || data;

      if (!itemsData.length) {
        console.error("No items found");
        return;
      }

      // Check if any item in this reference is cancelled (status 5 or Cancel)
      const isCancelled = itemsData.some(item => 
        String(item.kot_running_status) === "5" || 
        String(item.kot_running_status).toLowerCase() === "cancel"
      );

      const items = itemsData.map(item => ({
        name: item.item_name,
        qty: Number(item.item_qty),
        price: Number(item.item_price),
        group_name: item.course_name,
        table_name: item.table_name,
        day_srno: item.day_srno,
        remark_prod: item.remark_prod,
        is_cancelled: String(item.kot_running_status) === "5" || String(item.kot_running_status).toLowerCase() === "cancel"
      }));

      const total = itemsData.reduce(
        (sum, item) => sum + Number(item.total_amount),
        0
      );

      const payload = {
        hotel_name: itemsData[0].branch,
        bill_no: itemsData[0].order_ref,
        table: itemsData[0].table_name || "NA",
        date: `${itemsData[0].kot_date} ${itemsData[0].kot_time}`,
        is_cancelled: isCancelled, // 🛑 Flag passed to Node server
        items,
        total
      };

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
      window.print();
    })
    .catch(error => {
      console.error("Error:", error);
    });
}

window.onload = () => { printBill(); };
</script>