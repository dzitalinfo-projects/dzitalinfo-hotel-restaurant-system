kk<?php 
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: X-Requested-With');
header('Access-Control-Allow-Headers: Content-Type, Content-Range, Content-Disposition, Content-Description');
require_once('db.php');



error_reporting(0);
// error_reporting(E_ALL);
// ini_set('display_errors', 1);

$key=$_GET['key'];
$pswd=$_GET['pswd'];
$table=$_GET['table'];
$transac=$_GET['transac'];
$condition=$_GET['condition'];
$client_code = $_GET['client_code'];
$order_ref=$_GET['order_ref'];
$transaction_number=$_GET['transaction_number'];
$username=$_GET['username'];
$remark=$_GET['remark'];
$customer_id=$_GET['customer_id'];


$a=file_get_contents('php://input');
$post_decode_f=json_decode($a,true);
$post_decode=$a;
$login_name=$post_decode_f['login_name'];
$login_type=$post_decode_f['login_type'];
$login_status=$post_decode_f['login_status'];
$login_password=$post_decode_f['login_password'];

$branch=$post_decode_f['branch'];
$old_name=$post_decode_f['old_name'];
$old_table_name=$post_decode_f['old_table_name'];
$gst_bill=$post_decode_f['gst_bill'];
$groups_items_icons = $post_decode_f['groups_items_icons'];
$course_name=$post_decode_f['course'];
$reprint = $post_decode_f['reprint'];
$sales_total_permission = $post_decode_f['sales_total_permission'];
$kot_cancel_directly = $post_decode_f['kot_cancel_directly'];
$wifi_print = $post_decode_f['wifi_print'];
$printer_ip = $post_decode_f['printer_ip'];
$service_type_show = $post_decode_f['service_type_show'];
$origin_share_in_sale=$post_decode_f['origin_share_in_sale'];
$additional_charge_per=$post_decode_f['additional_charge_per'];

$additional_charge_per=$post_decode_f['additional_charge_per'];
$additional_charge_amount=$post_decode_f['additional_charge_amount'];
$charge_type=$post_decode_f['charge_type'];
$bill_with_kot=$post_decode_f['bill_with_kot'];

$company_name=$post_decode_f['company_name'];
$proprietor_mobile=$post_decode_f['mobile'];
$gstin_number=$post_decode_f['gstin'];
$gstin=$post_decode_f['gstin'];
$address=$post_decode_f['address'];
$bill_reference=$post_decode_f['bill_reference'];
$city=$post_decode_f['city'];
$state=$post_decode_f['state'];
$country=$post_decode_f['country'];
$terms_and_conditions=$post_decode_f['terms_and_conditions'];
$name=$post_decode_f['name'];
$online_order_status = isset($post_decode_f['online_order_status']) ? (int)$post_decode_f['online_order_status'] : 1;
$status=$post_decode_f['status'];
$unit=$post_decode_f['unit'];
$account_name=$post_decode_f['account_name'];
$bill_reference = $post_decode_f['bill_reference'];
$mobile_number=$post_decode_f['mobile_number'];
$table_name=$post_decode_f['table_name'];
$service_type_name=$post_decode_f['service_type_name'];
$active_status=$post_decode_f['active_status'];
$show_qr=$post_decode_f['show_qr'];
$online_order = isset($post_decode_f['online_order']) ? (int)$post_decode_f['online_order'] : 0;
$group=$post_decode_f['group'];
$item_name=$post_decode_f['item_name'];
$item_taxable_price=$post_decode_f['item_taxable_price'];
$item_tax=$post_decode_f['item_tax'];
$item_price=$post_decode_f['item_price'];
$item_status=$post_decode_f['item_status'];
$item_qty=$post_decode_f['item_qty'];
$id=$post_decode_f['id'];
$kot_running_status=$post_decode_f['kot_running_status'];
$kot_cancel_by    = $post_decode_f['updated_by'];
$remark_prod=$post_decode_f['remark_prod'];
$kot_running_time=date('H:i:s');

if($_GET['table_name_url']!=''){
    $table_name=$_GET['table_name_url'];
}
if($_GET['branch']!=''){
	$branch=$_GET['branch'];
}
if($_GET['login_name']!=''){
	$login_name=$_GET['login_name'];
}
if($_GET['login_type']!=''){
	$login_type=$_GET['login_type'];
}
if($_GET['service_type_name']!=''){
	$service_type_name=$_GET['service_type_name'];
}

$from_date=$_GET['from_date'];$to_date=$_GET['to_date'];


header("Content-Type: application/json");

if($_POST['key']!='' && $_POST['pswd']!='' && $_POST['transac']!=''){
	
if($_POST['table']=='groups'){	

	$item_name = $_POST['item_name'];
	$status = $_POST['status'];
	$branch = $_POST['branch'];
	$course = $_POST['course'];	
	$old_name = $_POST['old_name'];	
	$transac = $_POST['transac'];	
	$imageName = "";
	
	// 🔹 IMAGE UPLOAD
	if (!empty($_FILES['image']['name'])) {
		$ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
		$imageName = "group_" . time() . "." . $ext;
		move_uploaded_file($_FILES['image']['tmp_name'], "uploads/groups/" . $imageName);
	}

	// 🔹 INSERT
	if ($transac === "insert") {
		$sql = "INSERT INTO groups 
		  (item_name, branch, course_name, status, icon) 
		  VALUES ('$item_name','$branch','$course','$status','$imageName')";

		mysqli_query($conn, $sql);
		echo json_encode(["status" => "inserted"]);
		exit;
	}
	
		// 🔹 UPDATE
	if ($transac === "update") {
		$id = $_POST['id'];

		if ($imageName != "") {
			$sql = "UPDATE groups SET 
			  item_name='$item_name',
			  branch='$branch',
			  course_name='$course',
			  status='$status',
			  icon='$imageName'
			  WHERE id='$id'";
		} else {
			$sql = "UPDATE groups SET 
			  item_name='$item_name',
			  branch='$branch',
			  course_name='$course',
			  status='$status'
			  WHERE id='$id'";
		}
		$result = $conn->query($sql);
		$sql = "UPDATE items SET `group`='".$item_name."' where `group`='".$old_name."'";
		$result = $conn->query($sql);
			
		$sql = "update kot set group_name='".$item_name."' where group_name='".$old_name."'";
		$result = $conn->query($sql);
			
		$sql = "update store_details set `group`='".$item_name."' where `group`='".$old_name."'";
		$result = $conn->query($sql);

		mysqli_query($conn, $sql);
		echo json_encode(["status" => "updated"]);
		exit;
		
		}
	
}
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='check_login'){
		$sql = "SELECT  * FROM logins where (login_name='".$login_name."' and login_password='".$login_password."') and login_status=1";
		$result = $conn->query($sql);
		$status="no";
		if ($result->num_rows > 0) {
		while($data = $result->fetch_assoc()) {	
		$arr[]=$data;
			}
		$data= json_encode($arr);
		$status="ok";
		}	
		header('Content-Type:application/json');	
		echo json_encode(["status"=>$status,"data"=>$data]);exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='set_cancel_bill'){
		$sql_transactions_list = "update transactions_list set cancel_status=1,remark='".$remark."' where transaction_number='".$transaction_number."'";
		$conn->query($sql_transactions_list);
		
		$sql_store_details = "update store_details set cancel_status=1,remark='".$remark."' where transaction_number='".$transaction_number."'";
		$conn->query($sql_store_details);
		
		header('Content-Type:application/json');
		$data="ok";	
		echo json_encode(["status"=>$data]);exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='set_cancel_payment'){
	
	$a=file_get_contents('php://input');
	$post_decode_f=json_decode($a,true);
	$transaction_number=$post_decode_f['transaction_number'];
	$remark=$post_decode_f['remark'];
	$updated_by_name=$post_decode_f['updated_by_name'];

		$sql_transactions_list = "update transactions_list set cancel_status=1,updated_by_name='".$updated_by_name."',remark='".$remark."' where transaction_number='".$transaction_number."' and master_data='payments'";
		$conn->query($sql_transactions_list);
		
		header('Content-Type:application/json');
		$data="success";	
		echo json_encode(["status"=>$data]);exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='update_company'){
	$extra = "";
		if(isset($post_decode_f['date_of_purchase']) && $post_decode_f['date_of_purchase']!==''){
			$extra .= ",date_of_purchase='".$conn->real_escape_string($post_decode_f['date_of_purchase'])."'";
		}
		if(isset($post_decode_f['date_of_renewal']) && $post_decode_f['date_of_renewal']!==''){
			$extra .= ",date_of_renewal='".$conn->real_escape_string($post_decode_f['date_of_renewal'])."'";
		}
		if(isset($post_decode_f['project_amount'])){
			$extra .= ",project_amount=".floatval($post_decode_f['project_amount']);
		}
		if(isset($post_decode_f['renewal_amount'])){
			$extra .= ",renewal_amount=".floatval($post_decode_f['renewal_amount']);
		}
		// Biometric
		if(isset($post_decode_f['biometric_enabled'])){
			$bio_on = $post_decode_f['biometric_enabled']==='Yes' ? 'Yes' : 'No';
			$bio_type = $post_decode_f['biometric_type'] ?? '';
			if($bio_on!=='Yes' || !in_array($bio_type, ['Thumb','Face Recognition'], true)){
				$bio_type = '';
			}
			$extra .= ",biometric_enabled='".$bio_on."',biometric_type='".$bio_type."'";
		}

		$sql = "update company set company_name='".$company_name."',proprietor_mobile='".$proprietor_mobile."',gstin_number='".$gstin_number."',address='".$address."',city='".$city."',state='".$state."',country='".$country."',terms_and_conditions='".$terms_and_conditions."'".$extra." where id=1";
		$result = $conn->query($sql);
		header('Content-Type:application/json');
		echo json_encode($result ? ["status"=>"ok"] : ["status"=>"error","message"=>$conn->error]);
		exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get'){
	
	$sql = "SELECT  * FROM ".$table." order by id asc";
	
	if($table == 'service_types'){
        $sql = "SELECT id, name, online_order_status FROM service_types order by id asc";
    }
	
	if($condition=='status'){
		$sql = "SELECT  * FROM ".$table." where status=1 order by name asc";
		if($table=='logins'){
		$sql = "SELECT  * FROM ".$table." where login_status=1 order by name asc";
		}
	}
	if($table=='branches'){
		$sql = "SELECT  * FROM ".$table." order by name asc";
	if($condition=='status'){
		$sql = "SELECT  * FROM ".$table." where status=1 order by name asc";
	}
	if($condition=='get_branch_det'){
		$sql = "SELECT  * FROM ".$table." where  name='".$branch."' order by name asc";
	}
	}
	if($table=='logins'){
		$sql = "SELECT  * FROM ".$table." where id!=1";
	}

	if($table=='logins' && $condition=='status'){
		$sql = "SELECT  * FROM ".$table." where login_status=1 order by login_name asc";
	}
	if($table=='login_types'){
		$sql = "SELECT  * FROM ".$table." where id!=1";
	}
	if($table=='groups' || $table=='items'){
		$sql = "SELECT  * FROM ".$table." order by item_name asc";
	}
    if($table=='kot'){
		$sql = "SELECT  * FROM ".$table." where table_name='".$table_name."' order by item_name";
	}
	if($table=='get_kot_by_order_ref'){
		$sql = "SELECT  * FROM kot where order_ref='".$order_ref."' order by id asc";
	}
	if($table=='get_kot_by_id'){
        $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
        $sql = "SELECT * FROM kot WHERE id = ".$id." LIMIT 1";
    }
	if($table=='reprint_table'){

		$type = $_GET['type'];
		$from_date = $_GET['from_date'];
		$to_date = $_GET['to_date'];

		$sql = "SELECT * FROM reprint_table
				WHERE created_date BETWEEN '".$from_date."' AND '".$to_date."'";

		if($type == "kot"){
			$sql .= " AND item_name != 'Sales Bill'";
		}

		if($type == "sale"){
			$sql .= " AND item_name = 'Sales Bill'";
		}

		$sql .= " ORDER BY id DESC";
	}


	if($table=='get_active_table'){
		$service_type_name=$_GET['service_type_name'];
		 $sql = "SELECT  * FROM tables where table_booked_status=1 order by id asc";
		 if($service_type_name!=''){
			  $sql = "SELECT  * FROM tables where table_booked_status=1 and service_type_name='".$service_type_name."' order by id asc";
		 }
		 if($condition=='branch'){
		$sql = "SELECT  * FROM tables where table_booked_status=1 and branch='".$branch."' order by id asc"; 
		if($service_type_name!=''){
			  $sql = "SELECT  * FROM tables where table_booked_status=1 and branch='".$branch."'  and service_type_name='".$service_type_name."' order by id asc"; 
		 }
		 }
		 if($condition=='get_status_active_tables'){
		$sql = "SELECT  * FROM tables where active_status=1 and branch='".$branch."' order by id asc"; 
		if($service_type_name!=''){
			  $sql = "SELECT  * FROM tables where active_status=1 and branch='".$branch."' and service_type_name='".$service_type_name."' order by id asc";
		 }
		 }
	}
	if($table=='get_kot_details_by_table'){
		 $sql = "SELECT  * FROM kot where table_name='".$table_name."' and kot_status=0 order by id asc";
	}
	if($table=='accounts'){
		$sql = "SELECT  * FROM ".$table." order by account_name asc";
		if($condition=='status'){
		$sql = "SELECT  * FROM ".$table." where status=1 order by account_name asc";
		}
	}
	if($table=='courses'){
		$sql = "SELECT  * FROM ".$table." order by item_name asc";
	}
	if($table=='groups'){
		$sql = "SELECT  * FROM ".$table." order by item_name asc";
		if($condition=='branch'){
			$sql = "SELECT  * FROM ".$table." where FIND_IN_SET('".$branch."', branch) order by item_name asc";
		}
		if($condition=='get_active_groups'){
			$sql = "SELECT  * FROM ".$table." where FIND_IN_SET('".$branch."', branch) and status=1 order by item_name asc";
		}
	}
	if($table=='items'){
		$sql = "SELECT  * FROM ".$table." order by item_name asc";
		if($condition=='branch'){
			$sql = "SELECT  * FROM ".$table." where FIND_IN_SET('".$branch."', branch) order by item_name asc";
		}
		if($condition=='get_active_items'){
			$sql = "SELECT  i.*, g.course_name FROM items i LEFT JOIN groups g ON g.item_name = i.`group` where FIND_IN_SET('".$branch."', i.branch) and i.item_status=1 order by i.item_name asc";
		}
		if($condition=='get_active_items_by_service_type_name'){
			$sql = "SELECT  i.*, g.course_name FROM items i LEFT JOIN groups g ON g.item_name = i.`group` where FIND_IN_SET('".$branch."', i.branch) and i.item_status=1 and i.service_type_name='".$service_type_name."' order by i.item_name asc";
		}
	}

	if($table=='special_notes'){
		$item_name = $_GET['item_name'];

		$sql = "SELECT DISTINCT note, id
			FROM special_notes
			WHERE branch='".$branch."'
			AND status=1
			ORDER BY note ASC";
	}

	if($table=='products'){
		$sql = "SELECT  * FROM ".$table." order by name asc";
	}
    if($table=='tables'){
        $sql = "SELECT  * FROM ".$table." order by id asc";
        if($condition=='branch'){
            $sql = "SELECT  * FROM ".$table." where branch='".$branch."' order by id asc";
        }
    }
	if($table=='get_today_kots'){
		$kot_date=date('Y-m-d');
		$sql = "SELECT  * FROM kot where kot_date='".$kot_date."' and  (kot_status = 0 AND kot_running_status != 5)
        OR
        (kot_running_status = 5 AND cancel_approval_status  = 1) order by id asc";
		
		if($condition=='branch'){
			$sql = "SELECT * FROM kot WHERE kot_date='".$kot_date."' AND branch='".$branch."'
            AND ((kot_status = 0 AND kot_running_status != 5) OR (kot_running_status = 5 AND cancel_approval_status = 1)) 
            ORDER BY id ASC";
			if($login_type==5){
				
				$sql_logins = "SELECT  * FROM logins where login_name='".$login_name."'";
				$result_logins = $conn->query($sql_logins);
				$data_logins = $result_logins->fetch_object();
				$login_course_name=$data_logins->course_name;
				
				
			$sql = "SELECT * FROM kot WHERE kot_date='".$kot_date."' AND branch='".$branch."' AND course_name='".$login_course_name."'
            AND ((kot_status = 0 AND kot_running_status != 5) OR (kot_running_status = 5 AND cancel_approval_status = 1)) 
            ORDER BY id ASC";
			}
		}
		
		
	}
	if($table=='get_date_wise_kots'){
		$sql = "SELECT  * FROM kot where (kot_date between '".$from_date."' and '".$to_date."') and (kot_status=0 and kot_running_status!=5) order by id asc";
		
		if($condition=='branch'){
			$sql = "SELECT  * FROM kot where (kot_date between '".$from_date."' and '".$to_date."') and (kot_status=0 and kot_running_status!=5) and branch='".$branch."' order by id asc";
		}
	}
	if($table=='get_date_wise_kots_by_admin'){
		$group_name=$_GET['group_name'];
		$course_name=$_GET['course_name'];
		$sql = "SELECT  * FROM kot where (kot_date between '".$from_date."' and '".$to_date."') order by id asc";
		
		if($condition=='branch'){
			$sql = "SELECT  * FROM kot where (kot_date between '".$from_date."' and '".$to_date."')  and branch='".$branch."' ";
			
			// Add filters only if needed
			if ($course_name !== 'all' && $group_name === 'all') {
				$sql .= " AND course_name = '$course_name'";
			} elseif ($group_name !== 'all' && $course_name === 'all') {
				$sql .= " AND group_name = '$group_name'";
			} elseif ($course_name !== 'all' && $group_name !== 'all') {
				$sql .= " AND course_name = '$course_name' AND group_name = '$group_name'";
			}
			// Order by ID ascending
			$sql .= " ORDER BY id ASC";
			
		}
	}
	
	if($table=='payments'){
		$sql = "SELECT  * FROM transactions_list order by id asc";
		if($condition=='branch'){
			$sql = "SELECT  * FROM transactions_list where branch='".$branch."' and master_data='payments' order by id asc";
		}
		if($condition=='get_payments_by_transaction_number'){
			$sql = "SELECT  * FROM transactions_list where master_data='payments' and transaction_number='".$transaction_number."' order by id asc";
		}
		if($condition=='get_payments_by_dates'){
			$sql = "SELECT  * FROM transactions_list where branch='".$branch."' and master_data='payments' and (invoice_date between '".$from_date."' and '".$to_date."') ";
			if ($customer_id !== 'all') {
				$sql .= " AND customer_id = '$customer_id'";
			}
			$sql .= " ORDER BY invoice_date ASC";
		}
	}
	// ================= GET PRODUCT STOCK =================
if($table=='get_product_stock'){

    $item = $_GET['item'];
    $branch = $_GET['branch'];

    $sql = "
    SELECT 
        IFNULL(SUM(CASE WHEN master_data='purchase' THEN item_qty END),0)
        -
        IFNULL(SUM(CASE WHEN master_data='issue' THEN item_qty END),0)
        AS stock
    FROM store_details
   WHERE product_name='$item'
      AND branch='$branch'
      AND cancel_status=0
    ";

    $res = $conn->query($sql);
    $row = $res->fetch_assoc();

    echo json_encode([
        "stock" => (float)$row['stock']
    ]);
    exit;
}
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	if ($result->num_rows > 0) {
		while($data = $result->fetch_assoc()) {	
		$arr[]=$data;
			}
	  if($table=='company'){
		echo json_encode(["status"=>"ok","data"=>$arr]);
      }else{
		echo json_encode($arr);
        }
        } else {
            echo json_encode([]);
        }
    }
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_billing_details_by_dates'){
	$sql = "SELECT  * FROM transactions_list where (invoice_date between '".$from_date."' and '".$to_date."')";
	if($condition=='branch'){
		$sql = "SELECT  * FROM transactions_list where (invoice_date between '".$from_date."' and '".$to_date."') and branch='".$branch."' and cancel_status=0";
	}
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	if ($result->num_rows > 0) {
		while($data = $result->fetch_assoc()) {	
		$arr[]=$data;
			}
		echo json_encode($arr);
	}	
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_billing_details_by_dates_all'){

    $sql = "SELECT * FROM transactions_list
            WHERE (invoice_date BETWEEN '".$from_date."' AND '".$to_date."')
            AND master_data='sales'";

    if($condition=='branch'){
        $sql = "SELECT * FROM transactions_list
                WHERE (invoice_date BETWEEN '".$from_date."' AND '".$to_date."')
                AND branch='".$branch."'
                AND master_data='sales'";
    }

    $result = $conn->query($sql);

    header('Content-Type: application/json');

    $arr = array();

    if($result && $result->num_rows > 0){
        while($data = $result->fetch_assoc()){
            $arr[] = $data;
        }
    }

    echo json_encode($arr);
    exit;
}
	if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_billing_details_by_datetime'){

    $from_datetime = $_GET['from_datetime'];
    $to_datetime   = $_GET['to_datetime'];

    $sql = "SELECT * FROM transactions_list 
            WHERE master_data='sales'
            AND CONCAT(invoice_date,' ',invoice_time) 
            BETWEEN '$from_datetime' AND '$to_datetime'";

    if($condition=='branch'){
        $sql = "SELECT * FROM transactions_list 
                WHERE master_data='sales'
                AND branch='".$branch."'
                AND CONCAT(invoice_date,' ',invoice_time)
                BETWEEN '$from_datetime' AND '$to_datetime'";
    }

    $result = $conn->query($sql);

    header('Content-Type:application/json');

    if ($result->num_rows > 0) {
        while($data = $result->fetch_assoc()) {	
            $arr[] = $data;
        }
        echo json_encode($arr);
    } else {
        echo json_encode([]);
    }
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_bill_details_by_transaction_number'){
	$sql = "SELECT * FROM transactions_list 
        WHERE transaction_number='".$transaction_number."'
        AND cancel_status=0";
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	if ($result->num_rows > 0) {
		while($data = $result->fetch_assoc()) {	
		$arr1[]=$data;
			}
	}
	$sql2 = "SELECT * FROM store_details 
         WHERE transaction_number='".$transaction_number."'
         AND cancel_status=0";
	$result = $conn->query($sql2);
	header('Content-Type:application/json');
	if ($result->num_rows > 0) {
		while($data = $result->fetch_assoc()) {	
		$arr2[]=$data;
			}
	}	
	$data="success";
	echo json_encode(["status"=>$data,"data1"=>$arr1,"data2"=>$arr2]);
}
if ($key == 'dzital_key' && $pswd == 'Hibujji@123' && $transac == 'get_issue_details_by_transaction_number') {

    $transaction_number = $_GET['transaction_number'];

    $arr1 = [];
    $arr2 = [];

    // Header
    $sql1 = "
        SELECT * FROM transactions_list
        WHERE transaction_number='$transaction_number'
        AND master_data='issue'
        AND cancel_status=0
    ";

    $result1 = $conn->query($sql1);
    if ($result1 && $result1->num_rows > 0) {
        while ($row = $result1->fetch_assoc()) {
            $arr1[] = $row;
        }
    }

    // Items
    $sql2 = "
        SELECT * FROM store_details
        WHERE transaction_number='$transaction_number'
        AND master_data='issue'
        AND cancel_status=0
    ";

    $result2 = $conn->query($sql2);
    if ($result2 && $result2->num_rows > 0) {
        while ($row = $result2->fetch_assoc()) {
            $arr2[] = $row;
        }
    }

    echo json_encode([
        "status" => "success",
        "data1" => $arr1,
        "data2" => $arr2
    ]);
    exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_table_kot'){
	$sql = "SELECT  * FROM ".$table."";
	if($table=='groups' || $table=='items'){
		$sql = "SELECT  * FROM ".$table." order by item_name asc";
	}
    if($table=='kot'){
		$sql = "SELECT  * FROM ".$table." where table_name='".$table_name."' order by item_name";
	}
	if($table=='get_active_table'){
		 $sql = "SELECT  * FROM tables where table_booked_status=1 order by table_name";
		 if($condition=='branch'){
			$sql = "SELECT  * FROM tables where table_booked_status=1 and branch='".$branch."' order by table_name";
		 }
	}
	if($table=='get_kot_details_by_table'){
		 $sql = "SELECT * FROM kot 
            WHERE table_name='".$table_name."' 
            AND kot_status=0 
            AND (
            kot_running_status != 5 
            OR (kot_running_status = 5 AND cancel_approval_status = 1)
            ) order by id asc";
                    if($condition=='branch'){
                        $sql = "SELECT * FROM kot 
            WHERE table_name='".$table_name."' 
            AND kot_status=0 
            AND (
            kot_running_status != 5 
            OR (kot_running_status = 5 AND cancel_approval_status = 1)
            ) and branch='".$branch."' order by id asc"; 
                    }
	}
	if($table=='get_kot_details_by_order'){
		 $sql = "SELECT  * FROM kot where order_ref='".$order_ref."'  order by id asc";
	}
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	$arr = [];
	if ($result && $result->num_rows > 0) {
		while($data = $result->fetch_assoc()) {
			$arr[] = $data;
		}
	}
	echo json_encode(["status"=>"success","data"=>$arr]);
	exit;

}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='insert'){
	    if($table=='logins'){
			$sql = "insert into ".$table."
			(login_name,login_type,login_status,login_password,branch,course_name,reprint,sales_total_permission,kot_cancel_directly)
			values(
			'".$login_name."',
			'".$login_type."',
			'".$login_status."',
			'".$login_password."',
			'".$branch."',
			'".$course_name."',
			'".$reprint."',
			'".$sales_total_permission."',
			'".$kot_cancel_directly."'
			)";

			if($login_name!=''){
				$result = $conn->query($sql);
			}
		}
		if($table == 'service_types'){
        $sql = "INSERT INTO ".$table." (name, online_order_status) VALUES ('".$name."', ".$online_order_status.")";
			if($name != ''){
            $result = $conn->query($sql);
			}
		}
		if($table=='payment_modes'){
			$sql = "insert into ".$table."(name,status) values('".$name."','".$status."')";
			if($name!=''){
		    $result = $conn->query($sql);
        	}
		}
		if($table=='products'){
			$sql = "insert into ".$table."(name,unit,status,branch) 
					values('".$name."','".$unit."','".$status."','".$branch."')";
			if($name!=''){
				$result = $conn->query($sql);
			}
		}
		if($table=='accounts'){
			$sql = "insert into accounts(account_name,mobile_number,gstin,address,city,state,branch,status) values('".$account_name."','".$mobile_number."','".$gstin."','".$address."','".$city."','".$state."','".$branch."','".$status."')";
			if($account_name!=''){
		    $result = $conn->query($sql);
        	}
		}
		if($table=='groups'){
			$sql = "insert into groups(item_name,status,branch,course_name) values('".$item_name."','".$status."','".$branch."','".$course_name."')";
			if($item_name!=''){
		$result = $conn->query($sql);

		if(!$result){
			die("MYSQL ERROR : " . $conn->error);
		}
	}
		}
		if($table=='courses'){
			$sql = "insert into courses(item_name,status,origin_share_in_sale) values('".$item_name."','".$status."','".$origin_share_in_sale."')";
			if($item_name!=''){
		    $result = $conn->query($sql);
        	}
		}
		if($table=='items'){
			
			$imageName = "";
	
			// 🔹 IMAGE UPLOAD
			if (!empty($_FILES['item_img']['name'])) {
				$ext = pathinfo($_FILES['item_img']['name'], PATHINFO_EXTENSION);
				$imageName = "item_" . time() . "." . $ext;
				move_uploaded_file($_FILES['item_img']['tmp_name'], "uploads/items/" . $imageName);
			}	
			
			$group = $_POST['group'];
			$item_name = $_POST['item_name'];
			$short_cut = $_POST['short_cut'];
			$item_taxable_price = $_POST['item_taxable_price'];
			$item_tax = $_POST['item_tax'];
			$item_price = $_POST['item_price'];	
			$item_status = $_POST['item_status'];	
			$branch = $_POST['branch'];
			$service_type_name = $_POST['service_type_name'];
			
			$sql = "insert into items(`group`,item_name,short_cut,item_taxable_price,item_tax,item_price,item_status,branch,item_img,service_type_name) values('".$group."','".$item_name."','".$short_cut."','".$item_taxable_price."','".$item_tax."','".$item_price."','".$item_status."','".$branch."','".$imageName."','".$service_type_name."')";
			if($item_name!=''){
		    $result = $conn->query($sql);
        	}
		}
        if($table=='tables'){
            $charge_type = ($charge_type !== '' && $charge_type !== null) ? $charge_type : 1;
            $additional_charge_per = ($additional_charge_per !== '' && $additional_charge_per !== null) ? $additional_charge_per : 0;
            $additional_charge_amount = ($additional_charge_amount !== '' && $additional_charge_amount !== null) ? $additional_charge_amount : 0;
            $show_qr = ($show_qr !== '' && $show_qr !== null) ? $show_qr : 1;

           $sql = "INSERT INTO tables
            (table_name, active_status, branch, additional_charge_per, charge_type,
            additional_charge_amount, service_type_name, show_qr, online_order)
            VALUES
            ('".$table_name."', '".$active_status."', '".$branch."', '".$additional_charge_per."',
            '".$charge_type."', '".$additional_charge_amount."', '".$service_type_name."', '".$show_qr."', '".$online_order."')";

            if($table_name != ''){
                $result = $conn->query($sql);
                if(!$result){
                    echo json_encode(["status"=>"error","message"=>$conn->error]);
                    exit;
                }
            }
        }
		if($table=='branches'){
			$name = $conn->real_escape_string($post_decode_f['name'] ?? '');
			$address = $conn->real_escape_string($post_decode_f['address'] ?? '');
			$status = $conn->real_escape_string($post_decode_f['status'] ?? '1');
			$gst_bill = $conn->real_escape_string($post_decode_f['gst_bill'] ?? 'No');
			$groups_items_icons = $conn->real_escape_string($post_decode_f['groups_items_icons'] ?? '1');
			$wifi_print = isset($post_decode_f['wifi_print']) ? intval($post_decode_f['wifi_print']) : 0;
			$printer_ip = $conn->real_escape_string($post_decode_f['printer_ip'] ?? '');
			$service_type_show = isset($post_decode_f['service_type_show']) ? intval($post_decode_f['service_type_show']) : 0;
			$pre_bill = isset($post_decode_f['pre_bill']) ? intval($post_decode_f['pre_bill']) : 0;
			$bill_with_kot_val = isset($post_decode_f['bill_with_kot']) ? intval($post_decode_f['bill_with_kot']) : 1;
			$sound_alert_val = isset($post_decode_f['sound_alert']) ? intval($post_decode_f['sound_alert']) : 0;
			$show_logo_val = isset($post_decode_f['show_logo_on_bill']) ? intval($post_decode_f['show_logo_on_bill']) : 0;
			$show_qr_val = isset($post_decode_f['show_qr_on_bill']) ? intval($post_decode_f['show_qr_on_bill']) : 0;

			if($name!=''){
				$sql = "INSERT INTO branches (name, address, status, gst_bill, groups_items_icons, wifi_print, printer_ip, service_type_show, pre_bill, bill_with_kot, sound_alert, show_logo_on_bill, show_qr_on_bill)
				VALUES ('$name', '$address', '$status', '$gst_bill', '$groups_items_icons', $wifi_print, '$printer_ip', $service_type_show, $pre_bill, $bill_with_kot_val, $sound_alert_val, $show_logo_val, $show_qr_val)";
				$result = $conn->query($sql);
				if(!$result){
					echo json_encode(["status"=>"error","message"=>$conn->error]);
					exit;
				}
			}
		}
       // ISSUE TYPE INSERT
        if($table=='issue_type'){
            $sql = "INSERT INTO issue_type(name,status) VALUES('".$name."','".$status."')";
            if($name!=''){
            $result = $conn->query($sql);
            }
        }


		

	if ($table == 'transactions_list' && $condition == 'purchase') {

    $created_date = date('Y-m-d');
    $created_date_time = date('Y-m-d H:i:s');
	$invoice_time = date('H:i:s');

    $transaction_number = $post_decode_f['transaction_number'];
    $invoice_date       = $post_decode_f['invoice_date'];
	$customer_id      = $post_decode_f['customer_id'];
    $subtotal           = $post_decode_f['subtotal'];
    $invoice_value      = $post_decode_f['invoice_value'];
    $branch             = $post_decode_f['branch'];
    $updated_by_name    = $post_decode_f['username'];
	$discount_per   = $post_decode_f['discount_per'];
    $discount_amt   = $post_decode_f['discount_amt'];
    $additional_per = $post_decode_f['additional_per'];
    $additional_amt = $post_decode_f['additional_amt'];
    $remark             = $post_decode_f['remark'];

    // 🔒 DUPLICATE PROTECTION
    $check = $conn->query("
        SELECT id FROM transactions_list
        WHERE transaction_number = '$transaction_number'
          AND master_data = 'purchase'
    ");

    if ($check->num_rows > 0) {
        echo json_encode(["status" => "duplicate"]);
        exit;
    }

    $sql = "
      INSERT INTO transactions_list
      (transaction_number, invoice_date, invoice_time, bill_reference, customer_id, master_data, subtotal,invoice_disc_per,invoice_disc_amt,invoice_additional_per,invoice_additional_charges,invoice_value,
       branch, updated_by_name, remark, created_date, created_date_time)
      VALUES
      ('$transaction_number', '$invoice_date', '$invoice_time', '$bill_reference', '$customer_id', 'purchase',
       '$subtotal','$discount_per','$discount_amt','$additional_per','$additional_amt', '$invoice_value',
       '$branch', '$updated_by_name', '$remark',
       '$created_date', '$created_date_time')
    ";

    $conn->query($sql);

    echo json_encode(["status" => "purchase_inserted"]);
    exit; // 🔥 THIS WAS MISSING
}


if ($table == 'store_details' && $condition == 'purchase') {

    $transaction_number = $post_decode_f['transaction_number'];
    $invoice_date       = $post_decode_f['invoice_date'];
    $bill_reference     = $post_decode_f['bill_reference'];
	$customer_id      = $post_decode_f['customer_id'];
    $branch             = $post_decode_f['branch'];
    $updated_by_name    = $post_decode_f['username'];

    $created_date = date('Y-m-d');
    $created_time = date('H:i:s');

   foreach ($post_decode_f['items'] as $row) {

$product_name = trim($row['item']);
$qty = (float)$row['qty'];
$price = (float)$row['rate'];
$subtotal = (float)$row['subtotal'];

/* 🔥 CRITICAL VALIDATION */
if($product_name=='' || $qty<=0){
continue;
}


        $sql = "
        INSERT INTO store_details (transaction_number,customer_id,bill_reference,invoice_date,invoice_time,product_name,item_qty,item_price,subtotal,branch,updated_by_name,master_data,created_date,created_date_time,cancel_status
) VALUES (
            '$transaction_number','$customer_id','$bill_reference','$invoice_date','$created_time','$product_name','$qty','$price','$subtotal','$branch','$updated_by_name','purchase','$created_date',
            NOW(),
            0
        )";

        if (!$conn->query($sql)) {
            echo json_encode([
              "status" => "error",
              "error" => $conn->error
            ]);
            exit;
        }
    }
    echo json_encode(["status" => "store_details_inserted"]);
    exit;
}
   
// ================= ISSUE HEADER =================
if ($table == 'transactions_list' && $condition == 'issue') {

    $created_date = date('Y-m-d');
    $created_date_time = date('Y-m-d H:i:s');
    $invoice_time = date('H:i:s');
    $transaction_number = $post_decode_f['transaction_number'];
    $invoice_date       = $post_decode_f['date'];
    $branch             = $post_decode_f['branch'];
    $updated_by_name    = $post_decode_f['username'];
    $remark             = $post_decode_f['reference'];
    $issue_to           = $post_decode_f['issue_to'];

	// 🔒 DUPLICATE PROTECTION
$check = $conn->query("
    SELECT id FROM transactions_list
    WHERE transaction_number = '$transaction_number'
      AND master_data = 'issue'
");

if ($check->num_rows > 0) {
    echo json_encode(["status" => "duplicate"]);
    exit;
}

   $sql = "
  INSERT INTO transactions_list
  (transaction_number, invoice_date,invoice_time, master_data, remark, branch, issue_to, updated_by_name, created_date, created_date_time)
  VALUES
  ('$transaction_number', '$invoice_date', '$invoice_time', 'issue', '$remark', '$branch', '$issue_to', '$updated_by_name', '$created_date', '$created_date_time')
";

    $conn->query($sql);

    echo json_encode([
        "status"=>"issue_header_saved",
        "transaction_number"=>$transaction_number
    ]);
    exit;
}
// ================= ISSUE ITEMS =================
if ($table == 'store_details' && $condition == 'issue') {

    $transaction_number = $post_decode_f['transaction_number'];
    $invoice_date       = $post_decode_f['date'];
	
    $issue_to           = $post_decode_f['issue_to'];
    $branch             = $post_decode_f['branch'];
    $updated_by_name    = $post_decode_f['username'];
    $customer_id = $post_decode_f['customer_id'];
    $created_date = date('Y-m-d');
    $created_time = date('H:i:s');

    foreach ($post_decode_f['items'] as $row) {

       $product_name  = trim($row['item']);
$qty        = (float)$row['qty'];

if($product_name=='' || $qty<=0){
continue;
}

        $sql = "
INSERT INTO store_details
(transaction_number, customer_id, invoice_date, invoice_time,
 product_name, item_qty, item_price, subtotal, branch, issue_to,
 updated_by_name, master_data, created_date, created_date_time, cancel_status)
VALUES (
    '$transaction_number', '$customer_id','$invoice_date','$created_time','$product_name','$qty',0,0,'$branch','$issue_to','$updated_by_name', 'issue','$created_date',
    NOW(),
    0
)";
        $conn->query($sql);
    }

    echo json_encode(["status"=>"issue_items_saved"]);
    exit;
}


		header('Content-Type:application/json');
		$data="inserted";	
		echo json_encode(["status"=>$data]);exit;
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='update'){
	if($table=='logins'){
		$sql = "update ".$table." set
		login_name='".$login_name."',
		login_type=".$login_type.",
		login_status=".$login_status.",
		login_password='".$login_password."',
		branch='".$branch."',
		course_name='".$course_name."',
		reprint='".$reprint."',
		sales_total_permission='".$sales_total_permission."',
		kot_cancel_directly='".$kot_cancel_directly."'
		where id=".$id."";
	}
	if($table=='payment_modes'){
		$sql = "update ".$table." set name='".$name."',status=".$status."  where id=".$id."";
	}
	if($table == 'service_types'){
        $sql = "UPDATE ".$table." SET name='".$name."', online_order_status=".$online_order_status." WHERE id=".$id."";
	}

	if($table=='products'){
    $sql = "update ".$table." 
            set name='".$name."', unit='".$unit."', status=".$status.", branch='".$branch."'  
            where id=".$id."";
}
	if($table=='accounts'){
		$sql = "update ".$table." set account_name='".$account_name."',mobile_number='".$mobile_number."',gstin='".$gstin."',address='".$address."',city='".$city."',state='".$state."',branch='".$branch."',status='".$status."'  where id=".$id."";
	}
	if($table=='groups'){
		$sql = "update ".$table." set item_name='".$item_name."',status=".$status.",branch='".$branch."',course_name='".$course_name."'  where id=".$id."";
		$result = $conn->query($sql);
		
		$sql = "UPDATE items SET `group`='".$item_name."' where `group`='".$old_name."'";
		$result = $conn->query($sql);
			
		$sql = "update kot set group_name='".$item_name."' where group_name='".$old_name."'";
		$result = $conn->query($sql);
			
		$sql = "update store_details set `group`='".$item_name."' where `group`='".$old_name."'";
		$result = $conn->query($sql);
		
		header('Content-Type:application/json');
		$data="updated";	
		echo json_encode(["status"=>$data]);exit;
	}
	if($table=='courses'){
		$sql = "update ".$table." set item_name='".$item_name."',origin_share_in_sale='".$origin_share_in_sale."',status=".$status." where id=".$id."";
		$result = $conn->query($sql);
		
		$sql = "update groups set course_name='".$item_name."' where course_name='".$old_name."'";
		$result = $conn->query($sql);
		
		$sql = "update kot set course_name='".$item_name."' where course_name='".$old_name."'";
		$result = $conn->query($sql);
		
		$sql = "update store_details set course_name='".$item_name."' where course_name='".$old_name."'";
		$result = $conn->query($sql);
		
		header('Content-Type:application/json');
		$data="updated";	
		echo json_encode(["status"=>$data]);exit;
	}
	if($table=='items'){
		
		
		$imageName = "";
	
			// 🔹 IMAGE UPLOAD
			if (!empty($_FILES['item_img']['name'])) {
				$ext = pathinfo($_FILES['item_img']['name'], PATHINFO_EXTENSION);
				$imageName = "item_" . time() . "." . $ext;
				move_uploaded_file($_FILES['item_img']['tmp_name'], "uploads/items/" . $imageName);
			}
			
			$id = $_POST['id'];
			$group = $_POST['group'];
			$item_name = $_POST['item_name'];
			$short_cut = $_POST['short_cut'];
			$item_taxable_price = $_POST['item_taxable_price'];
			$item_tax = $_POST['item_tax'];
			$item_price = $_POST['item_price'];	
			$item_status = $_POST['item_status'];	
			$branch = $_POST['branch'];
			$old_name = $_POST['old_name'];
			$service_type_name = $_POST['service_type_name'];
		
		if($imageName!=''){
			$sql = "update ".$table." set `group`='".$group."',item_name='".$item_name."',short_cut='".$short_cut."',item_taxable_price='".$item_taxable_price."',item_tax='".$item_tax."',item_price='".$item_price."',item_status='".$item_status."',branch='".$branch."',item_img='".$imageName."',service_type_name='".$service_type_name."'  where id=".$id."";
			$result = $conn->query($sql);
		}
		if($imageName==''){
			$sql = "update ".$table." set `group`='".$group."',item_name='".$item_name."',short_cut='".$short_cut."',item_taxable_price='".$item_taxable_price."',item_tax='".$item_tax."',item_price='".$item_price."',item_status='".$item_status."',branch='".$branch."',service_type_name='".$service_type_name."' where id=".$id."";
			$result = $conn->query($sql);
		}
		
		$sql = "update kot set item_name='".$item_name."' where item_name='".$old_name."'";
		$result = $conn->query($sql);
			
		$sql = "update store_details set `item_name`='".$item_name."' where `item_name`='".$old_name."'";
		$result = $conn->query($sql);
		
		header('Content-Type:application/json');
		$data="updated";	
		echo json_encode(["status"=>$data]);exit;
		
		
	}
	if($table=='tables'){
		$charge_type = ($charge_type !== '' && $charge_type !== null) ? $charge_type : 1;
		$additional_charge_amount = ($additional_charge_amount !== '' && $additional_charge_amount !== null) ? $additional_charge_amount : 0;
		$show_qr = ($show_qr !== '' && $show_qr !== null) ? $show_qr : 1;
		$sql = "update ".$table." set table_name='".$table_name."',active_status=".$active_status.",branch='".$branch."',additional_charge_per='".$additional_charge_per."',charge_type='".$charge_type."',additional_charge_amount='".$additional_charge_amount."',service_type_name='".$service_type_name."',show_qr='".$show_qr."',online_order='".$online_order."'  where id=".$id."";
	}
	if($table=='update_kot_status'){
        if($kot_running_status==2){
            $kot_running_time_column='recieved_time';
        }
        if($kot_running_status==3){
            $kot_running_time_column='ready_time';
        }
		if($kot_running_status==4){
            $kot_running_time_column='delivered_time';
        }
		if($kot_running_status==5){
            $kot_running_time_column='cancel_time';
			
			$sql = "SELECT  * FROM logins where login_name='".$kot_cancel_by."' ";
		$result = $conn->query($sql);
		if ($result->num_rows > 0) {
		while($data = $result->fetch_assoc()) {	
		$kot_cancel_directly=$data['kot_cancel_directly'];
			}
			}
			 if($kot_cancel_directly==0){
				$sql = "UPDATE kot SET
						cancel_approval_status=1,
						kot_cancel_by='".$kot_cancel_by."'
						WHERE id=".$id."";
				$conn->query($sql);
			}

			if($kot_cancel_directly==1){
				$sql = "UPDATE kot SET
						cancel_approval_status=0,
						cancel_approval_by_name='".$kot_cancel_by."',
						kot_cancel_by='".$kot_cancel_by."'
						WHERE id=".$id."";
				$conn->query($sql);
			}
			 
        }
		if($kot_running_status==5){

    $sql = "UPDATE kot SET
            kot_running_status=".$kot_running_status.",
            $kot_running_time_column='".$kot_running_time."',
            remark_prod='".$remark_prod."',
            kot_cancel_by='".$kot_cancel_by."'
            WHERE id=".$id;

}else{

    $sql = "UPDATE kot SET
            kot_running_status=".$kot_running_status.",
            $kot_running_time_column='".$kot_running_time."'
            WHERE id=".$id;
}

$conn->query($sql);	}	
	if($table=='update_kot_status_admin_approval'){
    $username=$_GET['username'];
    $id=$_GET['id'];

    $sql = "UPDATE kot SET
            cancel_approval_status=0,
            cancel_approval_by_name='".$username."',
            kot_cancel_by='".$username."'
            WHERE id=".$id;

    $conn->query($sql);

    echo json_encode(["status"=>"success"]);
    exit;
}
    if($table=='update_kot_status_by_order_ref'){
            $kot_running_time_column='recieved_time';
				$sql = "update kot set kot_running_status=2,$kot_running_time_column='".$kot_running_time."'  where order_ref=".$order_ref." and kot_running_status=1";
	}
	if($table=='transfer_kot_table'){
		
		  
		
		$sql = "update tables set table_booked_status=1  where table_name='".$table_name."' and  branch='".$branch."'";
		$result = $conn->query($sql);
		
		$sql = "update kot set table_name='".$table_name."'  where id=".$id."";
		$result = $conn->query($sql);
		
		  $sql = "SELECT COUNT(*) AS total FROM kot WHERE table_name = '$old_table_name' AND kot_status = 0 AND kot_running_status != 5";
			$result = $conn->query($sql);
			$row = $result->fetch_assoc();
		 $table_num_rows = $row['total'];

    if ($table_num_rows == 0) {
		$sql = "update tables set table_booked_status=0  where table_name='".$old_table_name."' and  branch='".$branch."'";
		$result = $conn->query($sql);
	}
		
		$sql = "update kot set table_name='".$table_name."'  where id=".$id."";
	}
	// ISSUE TYPE UPDATE
    if($table=='issue_type'){
    $sql = "UPDATE issue_type SET name='".$name."',status='".$status."' WHERE id=".$id."";
   }
   // ================= UPDATE PURCHASE =================
if ($table == 'transactions_list' && $condition == 'purchase_update') {

    $transaction_number = $post_decode_f['transaction_number'];
    $invoice_date       = $post_decode_f['invoice_date'];
	
    $subtotal           = $post_decode_f['subtotal'];
    $invoice_value      = $post_decode_f['invoice_value'];
    $remark             = $post_decode_f['remark'];
    $branch             = $post_decode_f['branch'];
    $updated_by_name    = $post_decode_f['username'];
    $bill_reference = $post_decode_f['bill_reference'];
	$discount_per   = $post_decode_f['discount_per'];
	$discount_amt   = $post_decode_f['discount_amt'];
	$additional_per = $post_decode_f['additional_per'];
	$additional_amt = $post_decode_f['additional_amt'];
$invoice_time = date('H:i:s');
    // 🔹 Update Header
    $sql = "
        UPDATE transactions_list SET
    invoice_date = '$invoice_date',
	invoice_time = '$invoice_time',
    bill_reference = '$bill_reference',
    subtotal = '$subtotal',
    invoice_disc_per = '$discount_per',
    invoice_disc_amt = '$discount_amt',
    invoice_additional_per = '$additional_per',
    invoice_additional_charges = '$additional_amt',
    invoice_value = '$invoice_value',
    updated_by_name = '$updated_by_name'
WHERE transaction_number = '$transaction_number'
AND master_data = 'purchase'
    ";
    $conn->query($sql);

   // 🔹 Delete old items
$conn->query("
    DELETE FROM store_details 
    WHERE transaction_number='$transaction_number'
    AND master_data='purchase'
");
$created_time = date('H:i:s');

// 🔹 Insert new items
foreach ($post_decode_f['items'] as $row) {

$product_name = trim($row['item']);
$qty = (float)$row['qty'];
$rate = (float)$row['rate'];
$subtotal = (float)$row['subtotal'];

if($product_name=='' || $qty<=0){
continue;
}
    $customer_id = $post_decode_f['customer_id'];
    $bill_reference = $post_decode_f['bill_reference'];

    $sql2 = "
    INSERT INTO store_details 
    (transaction_number, customer_id, bill_reference, invoice_date,invoice_time,
     product_name, item_qty, item_price, subtotal,
     branch, updated_by_name, master_data, cancel_status)
    VALUES (
        '$transaction_number',
        '$customer_id',
        '$bill_reference',
        '$invoice_date',
		'$created_time',
        '$product_name',
        '$qty',
        '$rate',
        '$subtotal',
        '$branch',
        '$updated_by_name',
        'purchase',
        0
    )";

    $conn->query($sql2);
}
    echo json_encode(["status"=>"purchase_updated"]);
    exit;
}// ================= UPDATE ISSUE =================
if ($table == 'transactions_list' && $condition == 'issue_update') {

    $rawData = file_get_contents("php://input");
    $post_decode_f = json_decode($rawData, true);

    $transaction_number = $post_decode_f['transaction_number'];
    $invoice_date       = $post_decode_f['date'];
    $issue_to           = $post_decode_f['issue_to'];
    $remark             = $post_decode_f['reference'];
    $branch             = $post_decode_f['branch'];
    $updated_by_name    = $post_decode_f['username'];
    $invoice_time = date('H:i:s');
    // Update header
   $conn->query("
    UPDATE transactions_list SET
        invoice_date='$invoice_date',
		invoice_time='$invoice_time',
        issue_to='$issue_to',
        remark='$remark',
        branch='$branch',
        updated_by_name='$updated_by_name'
    WHERE transaction_number='$transaction_number'
    AND master_data='issue'
");

    // Delete old items
    $conn->query("
        DELETE FROM store_details 
        WHERE transaction_number='$transaction_number'
        AND master_data='issue'
    ");
$created_time = date('H:i:s');
    // Insert new items
    foreach ($post_decode_f['items'] as $row) {

       $product_name  = trim($row['item']);
$qty        = (float)$row['qty'];

if($product_name=='' || $qty<=0){
continue;
}
        $conn->query("
        INSERT INTO store_details
        (transaction_number, issue_to, invoice_date,invoice_time,
         product_name, item_qty, branch,
         updated_by_name, master_data, cancel_status)
        VALUES (
            '$transaction_number','$issue_to','$invoice_date','$created_time',
            '$product_name','$qty','$branch',
            '$updated_by_name','issue',0
        )");
    }

    echo json_encode(["status"=>"issue_updated"]);
    exit;
}	
     if($table=='branches'){
			$pre_bill = isset($post_decode_f['pre_bill']) ? intval($post_decode_f['pre_bill']) : 0; // ✅ Catch payload
			$bill_with_kot_val = isset($post_decode_f['bill_with_kot']) ? intval($post_decode_f['bill_with_kot']) : 1;
			$sound_alert_val = isset($post_decode_f['sound_alert']) ? intval($post_decode_f['sound_alert']) : 0;
            $show_logo_val = isset($post_decode_f['show_logo_on_bill']) ? intval($post_decode_f['show_logo_on_bill']) : 0;
            $show_qr_val = isset($post_decode_f['show_qr_on_bill']) ? intval($post_decode_f['show_qr_on_bill']) : 0;

    $sql = "update branches set name='".$name."', address='".$address."', status='".$status."', gst_bill='".$gst_bill."', groups_items_icons='".$groups_items_icons."', wifi_print=".$wifi_print.", printer_ip='".$printer_ip."', service_type_show=".$service_type_show.", pre_bill=".$pre_bill.", bill_with_kot=".$bill_with_kot_val.", sound_alert=".$sound_alert_val.", show_logo_on_bill=".$show_logo_val.", show_qr_on_bill=".$show_qr_val." where id=".$id."";

    $result = $conn->query($sql);
			
			$sql = "update accounts set branch='".$name."' where branch='".$old_name."'";
			$result = $conn->query($sql);
			
			$sql = "UPDATE groups SET branch = REPLACE(branch, '".$old_name."', '".$name."') WHERE FIND_IN_SET('".$old_name."', REPLACE(branch, ' ', '')) > 0";
			$result = $conn->query($sql);
			
			$sql = "UPDATE items SET branch = REPLACE(branch, '".$old_name."', '".$name."') WHERE FIND_IN_SET('".$old_name."', REPLACE(branch, ' ', '')) > 0";
			$result = $conn->query($sql);
			
			$sql = "update kot set branch='".$name."' where branch='".$old_name."'";
			$result = $conn->query($sql);
			
			$sql = "update logins set branch='".$name."' where branch='".$old_name."'";
			$result = $conn->query($sql);
			
			$sql = "update products SET branch = REPLACE(branch, '".$old_name."', '".$name."') WHERE FIND_IN_SET('".$old_name."', REPLACE(branch, ' ', '')) > 0";
			$result = $conn->query($sql);
			
			$sql = "update store_details set branch='".$name."' where branch='".$old_name."'";
			$result = $conn->query($sql);
			
			$sql = "update tables set branch='".$name."' where branch='".$old_name."'";
			$result = $conn->query($sql);
			
			$sql = "update transactions_list set branch='".$name."' where branch='".$old_name."'";
			$result = $conn->query($sql);
			
			header('Content-Type:application/json');
			$data="updated";	
			echo json_encode(["status"=>$data]);exit;
		}
		$result = $conn->query($sql);
		
		
		$kot_query = "SELECT * FROM kot WHERE id = $id";
		$kot_result = $conn->query($kot_query);

		if ($kot_result && $kot_result->num_rows > 0) {

			$kot_data = $kot_result->fetch_object();
			$table_name = $kot_data->table_name;

			$sql = "SELECT COUNT(*) AS total
					FROM kot
					WHERE table_name = '$table_name'
					AND kot_status = 0
					AND kot_running_status != 5";

			$result = $conn->query($sql);
			$row = $result->fetch_assoc();

			$table_num_rows = $row['total'];

			if ($table_num_rows == 0) {
				$sql = "UPDATE tables
						SET table_booked_status = 0
						WHERE table_name = '$table_name'";
				$conn->query($sql);
			}
		}
		
		
		header('Content-Type:application/json');
		$data="updated";	
		echo json_encode(["status"=>$data]);exit;
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='delete'){
 $sql = "delete from ".$table." WHERE id='".$id."'";
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	$data="deleted";	
	echo json_encode(["status"=>$data]);	exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='delete_by_transaction_number'){
 $sql = "delete from ".$table." WHERE transaction_number='".$transaction_number."'";
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	$data="deleted";	
	echo json_encode(["status"=>$data]);	exit;
}

// if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='insert_kot'){
    
//     $order_ref = isset($_GET['order_ref']) ? $conn->real_escape_string($_GET['order_ref']) : '';

//     if(empty($order_ref)) {
//         header('Content-Type:application/json');
//         echo json_encode(["status" => "error", "message" => "Missing order reference"]);
//         exit;
//     }

//     $kot_date = date('Y-m-d'); 
//     $kot_time = date('H:i:s');
	
//     // Get the sr_no starts
//     $sql_srno = "SELECT * FROM kot WHERE branch = '".$branch."' AND kot_date = '".$kot_date."' group by order_ref";
//     $result_srno = $conn->query($sql_srno);
//     $day_srno = $result_srno->num_rows + 1;
    
//     $table_name = ""; 

//     // 🛡️ START TRANSACTION to keep batch safe
//     $conn->begin_transaction();

//     try {
//         foreach($post_decode_f as $post_decode){
//             $group_name = $conn->real_escape_string($post_decode['group_name']);
//             $table_name = $conn->real_escape_string($post_decode['table_name']);
//             $item_name = $conn->real_escape_string($post_decode['item_name']);
//             $remark_prod = $conn->real_escape_string($post_decode['remark_prod']);
//             $item_qty = $conn->real_escape_string($post_decode['item_qty']);
//             $item_price = $conn->real_escape_string($post_decode['item_price']);
//             $service_type_name = $conn->real_escape_string($post_decode['service_type_name']);
//             $total_amount = $item_qty * $item_price;
            
//             if(empty($item_name)) continue;

//             // 🛑 DUPLICATE GUARD PER ITEM: Check if this item_name + order_ref already exists
//             $check_item_dup = $conn->query("
//                 SELECT id FROM kot 
//                 WHERE order_ref = '".$order_ref."' 
//                 AND item_name = '".$item_name."' 
//                 AND branch = '".$branch."' 
//                 LIMIT 1
//             ");

//             // If this item already exists under this order reference, skip inserting it again!
//             if($check_item_dup && $check_item_dup->num_rows > 0) {
//                 continue; 
//             }

//             $groups_query = "select * from groups where item_name='".$group_name."' and FIND_IN_SET('".$branch."', branch)";
//             $groups_result = $conn->query($groups_query);
//             $group_data = $groups_result->fetch_object();
//             $course_name = $group_data ? $group_data->course_name : '';
            
//             $items_query = "select * from items where item_name='".$item_name."' and FIND_IN_SET('".$branch."', branch) ";
//             if($service_type_name != ''){
//                 $items_query = "select * from items where item_name='".$item_name."' and FIND_IN_SET('".$branch."', branch) and service_type_name='".$service_type_name."'";
//             }
//             $items_result = $conn->query($items_query);
//             $items_data = $items_result->fetch_object();
            
//             $item_taxable_price = $items_data ? $items_data->item_taxable_price : 0;
//             $item_tax = $items_data ? $items_data->item_tax : 0;
            
//             $item_tax_value = ($item_taxable_price * $item_tax) / 100;
//             $total_taxable_value = $item_taxable_price * $item_qty;
//             $total_tax_value = $item_tax_value * $item_qty;
            
//             $sql = "insert into kot(
//             table_name, group_name, item_name, item_qty, item_price, total_amount, 
//             remark_prod, order_ref, kot_date, kot_time, branch, kot_running_status, 
//             course_name, kot_updated_by_name, item_taxable_price, item_tax, 
//             item_tax_value, total_taxable_value, total_tax_value, day_srno, service_type_name
//             ) values(
//             '".$table_name."', '".$group_name."', '".$item_name."', '".$item_qty."', '".$item_price."', '".$total_amount."', 
//             '".$remark_prod."', '".$order_ref."', '".$kot_date."', '".$kot_time."', '".$branch."', '1', 
//             '".$course_name."', '".$username."', '".$item_taxable_price."', '".$item_tax."', 
//             '".$item_tax_value."', '".$total_taxable_value."', '".$total_tax_value."', '".$day_srno."', '".$service_type_name."'
//             )";

//             $result = $conn->query($sql);
//             if(!$result){
//                 throw new Exception("MYSQL ERROR : " . $conn->error);
//             }

//             if(trim($remark_prod) != ''){
//                 $checkNote = $conn->query("
//                     SELECT id FROM special_notes
//                     WHERE item_name='".$item_name."'
//                     AND note='".$remark_prod."'
//                     AND branch='".$branch."'
//                     LIMIT 1
//                 ");

//                 if($checkNote->num_rows == 0){
//                     $conn->query("
//                         INSERT INTO special_notes(item_name,note,branch,status)
//                         VALUES('".$item_name."','".$remark_prod."','".$branch."',1)
//                     ");
//                 }
//             }
//         }
        
//         // Update table booking status
//         if(!empty($table_name)){
//             $sql_table = "update tables set table_booked_status=1 where table_name='".$table_name."' and branch='".$branch."'";
//             $conn->query($sql_table);
//         }

//         $conn->commit();

//         header('Content-Type:application/json');
//         echo json_encode(["status" => "success"]);
//         exit;

//     } catch (Exception $e) {
//         $conn->rollback();
//         header('Content-Type:application/json');
//         echo json_encode(["status" => "error", "message" => $e->getMessage()]);
//         exit;
//     }
// }

// ================= BRANCH BILL LOGO (upload / delete) =================
if($key=='dzital_key' && $pswd=='Hibujji@123' && ($transac=='upload_branch_logo' || $transac=='delete_branch_logo')){
    header('Content-Type: application/json');
    $branch_id = intval($_GET['branch_id'] ?? 0);
    if($branch_id <= 0){
        echo json_encode(["status"=>"error","message"=>"Missing branch id"]); exit;
    }

    $uploadDir = __DIR__ . "/uploads/logo/";
    if(!is_dir($uploadDir)){ @mkdir($uploadDir, 0777, true); }

    $oldFile = '';
    $rq = $conn->query("SELECT logo_image FROM branches WHERE id=".$branch_id." LIMIT 1");
    if($rq && $rw = $rq->fetch_assoc()){ $oldFile = basename($rw['logo_image']); }

    if($transac=='upload_branch_logo'){
        if(empty($_FILES['logo_image']['name'])){
            echo json_encode(["status"=>"error","message"=>"No file selected"]); exit;
        }
        $ext = strtolower(pathinfo($_FILES['logo_image']['name'], PATHINFO_EXTENSION));
        if(!in_array($ext, ['png','jpg','jpeg','gif','webp'], true)){
            echo json_encode(["status"=>"error","message"=>"Only png, jpg, jpeg, gif, webp allowed"]); exit;
        }
        if($_FILES['logo_image']['size'] > 2*1024*1024){
            echo json_encode(["status"=>"error","message"=>"Image must be under 2 MB"]); exit;
        }
        $fileName = "logo_".$branch_id."_".time().".".$ext;
        if(!move_uploaded_file($_FILES['logo_image']['tmp_name'], $uploadDir.$fileName)){
            echo json_encode(["status"=>"error","message"=>"Upload failed (check uploads/logo folder permission)"]); exit;
        }
        $conn->query("UPDATE branches SET logo_image='".$conn->real_escape_string($fileName)."' WHERE id=".$branch_id);
        if($oldFile != '' && file_exists($uploadDir.$oldFile)){ @unlink($uploadDir.$oldFile); }
        echo json_encode(["status"=>"updated","logo_image"=>$fileName]); exit;
    }

    // delete_branch_logo
    $conn->query("UPDATE branches SET logo_image='', show_logo_on_bill=0 WHERE id=".$branch_id);
    if($oldFile != '' && file_exists($uploadDir.$oldFile)){ @unlink($uploadDir.$oldFile); }
    echo json_encode(["status"=>"deleted"]); exit;
}
  
  // ================= BRANCH BILL QR (upload / delete) =================
if($key=='dzital_key' && $pswd=='Hibujji@123' && ($transac=='upload_branch_qr' || $transac=='delete_branch_qr')){
    header('Content-Type: application/json');
    $branch_id = intval($_GET['branch_id'] ?? 0);
    if($branch_id <= 0){
        echo json_encode(["status"=>"error","message"=>"Missing branch id"]); exit;
    }

    $uploadDir = __DIR__ . "/uploads/qr/";
    if(!is_dir($uploadDir)){ @mkdir($uploadDir, 0777, true); }

    $oldFile = '';
    $rq = $conn->query("SELECT qr_image FROM branches WHERE id=".$branch_id." LIMIT 1");
    if($rq && $rw = $rq->fetch_assoc()){ $oldFile = basename($rw['qr_image']); }

    if($transac=='upload_branch_qr'){
        if(empty($_FILES['qr_image']['name'])){
            echo json_encode(["status"=>"error","message"=>"No file selected"]); exit;
        }
        $ext = strtolower(pathinfo($_FILES['qr_image']['name'], PATHINFO_EXTENSION));
        if(!in_array($ext, ['png','jpg','jpeg','gif','webp'], true)){
            echo json_encode(["status"=>"error","message"=>"Only png, jpg, jpeg, gif, webp allowed"]); exit;
        }
        if($_FILES['qr_image']['size'] > 2*1024*1024){
            echo json_encode(["status"=>"error","message"=>"Image must be under 2 MB"]); exit;
        }
        $fileName = "qr_".$branch_id."_".time().".".$ext;
        if(!move_uploaded_file($_FILES['qr_image']['tmp_name'], $uploadDir.$fileName)){
            echo json_encode(["status"=>"error","message"=>"Upload failed (check uploads/qr folder permission)"]); exit;
        }
        $conn->query("UPDATE branches SET qr_image='".$conn->real_escape_string($fileName)."' WHERE id=".$branch_id);
        if($oldFile != '' && file_exists($uploadDir.$oldFile)){ @unlink($uploadDir.$oldFile); }
        echo json_encode(["status"=>"updated","qr_image"=>$fileName]); exit;
    }

    // delete_branch_qr
    $conn->query("UPDATE branches SET qr_image='', show_qr_on_bill=0 WHERE id=".$branch_id);
    if($oldFile != '' && file_exists($uploadDir.$oldFile)){ @unlink($uploadDir.$oldFile); }
    echo json_encode(["status"=>"deleted"]); exit;
}
// ================= EMPTY KOT / SALES (uses existing OTP verification) =================
define('TECH_OTP_MOBILE', '8121424852');

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='empty_data'){
    header('Content-Type: application/json');
    $purpose = $post_decode_f['table'] ?? '';
    $token   = $conn->real_escape_string($post_decode_f['token'] ?? '');
    if(!in_array($purpose, ['kot','sales'], true) || $token === ''){
        echo json_encode(["status"=>"error","message"=>"Invalid request"]); exit;
    }

    $mob = TECH_OTP_MOBILE;
    $cc = $conn->real_escape_string($client_code.'|'.$purpose);
    $r = $conn->query("SELECT id FROM otp_verifications
                       WHERE token='$token' AND mobile='$mob' AND client_code='$cc'
                         AND verified=1 AND created_at >= NOW() - INTERVAL 15 MINUTE
                       LIMIT 1");
    $row = $r ? $r->fetch_assoc() : null;
    if(!$row){
        echo json_encode(["status"=>"error","message"=>"Approval expired. Please get a new OTP."]); exit;
    }
    $conn->query("UPDATE otp_verifications SET token='' WHERE id=".(int)$row['id']);

    $deleted = 0;
    if($purpose === 'kot'){
        $conn->query("DELETE FROM kot");
        $deleted += $conn->affected_rows;
        $conn->query("UPDATE tables SET table_booked_status=0");
    }
    if($purpose === 'sales'){
        $conn->query("DELETE FROM store_details WHERE master_data='sales'");
        $deleted += $conn->affected_rows;
        $conn->query("DELETE FROM transactions_list WHERE master_data='sales'");
        $deleted += $conn->affected_rows;
    }
    echo json_encode(["status"=>"ok","deleted"=>$deleted]);
    exit;
}


// ================= OTP =================
define('OTP_DEV_MODE', false);

function send_sms($mobile, $otp){
    // Must match the DLT-approved template exactly (including the dash)
    $message = "Dear Customer, Your DZITAL OTP is $otp. Do not share this OTP with anyone. – DZITAL INFO.COM";



    $url = "https://dzitalinfo.com/dzital_restaurant/navy_api.php?key=dzital_key&pswd=Hibujji@123&transac=check_otp&otp=" . $otp
         . "&mobile=" . $mobile
         . "";

    $response = @file_get_contents($url);
    error_log("SMS response: " . $response); // remove once it works

    if ($response === false || trim($response) === '') return false;
    if (preg_match('/error|fail|invalid/i', $response)) return false;
    return true;
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='send_otp'){
    header('Content-Type: application/json');
    try {
        $mobile = preg_replace('/\D/', '', $_GET['mobile'] ?? '');
       $purpose = preg_replace('/[^a-z]/', '', $_GET['purpose'] ?? '');
       $cc = $conn->real_escape_string($purpose !== '' ? $client_code.'|'.$purpose : $client_code);

        if(!preg_match('/^[6-9]\d{9}$/', $mobile)){
            echo json_encode(["status"=>"error","message"=>"Invalid mobile number"]); exit;
        }

        $r = $conn->query("SELECT COUNT(*) c FROM otp_verifications
                           WHERE mobile='$mobile' AND created_at >= NOW() - INTERVAL 1 HOUR");
        $cnt = $r ? (int)$r->fetch_assoc()['c'] : 0;
        if($cnt >= 5){
            echo json_encode(["status"=>"error","message"=>"Too many attempts. Try again later."]); exit;
        }

        $otp  = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $hash = $conn->real_escape_string(password_hash($otp, PASSWORD_DEFAULT));

        $ok = $conn->query("INSERT INTO otp_verifications (mobile, client_code, otp_hash, expires_at)
                            VALUES ('$mobile','$cc','$hash', NOW() + INTERVAL 5 MINUTE)");
        if(!$ok){
            echo json_encode(["status"=>"error","message"=>"DB: ".$conn->error]); exit;
        }

        if(OTP_DEV_MODE){
            echo json_encode(["status"=>"sent","dev_otp"=>$otp]); exit;
        }

        if(send_sms($mobile, $otp)){
            echo json_encode(["status"=>"sent"]);
        } else {
            echo json_encode(["status"=>"error","message"=>"Could not send SMS"]);
        }
    } catch (Throwable $e) {
        echo json_encode(["status"=>"error","message"=>"DEBUG: ".$e->getMessage()]);
    }
    exit;
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='verify_otp'){
    header('Content-Type: application/json');
    $mobile = preg_replace('/\D/', '', $_GET['mobile'] ?? '');
    $otp    = preg_replace('/\D/', '', $_GET['otp'] ?? '');
   $purpose = preg_replace('/[^a-z]/', '', $_GET['purpose'] ?? '');
$cc = $conn->real_escape_string($purpose !== '' ? $client_code.'|'.$purpose : $client_code);

    $r = $conn->query("SELECT * FROM otp_verifications
                       WHERE mobile='$mobile' AND client_code='$cc'
                         AND verified=0 AND expires_at > NOW()
                       ORDER BY id DESC LIMIT 1");
    $row = $r ? $r->fetch_assoc() : null;

    if(!$row){
        echo json_encode(["status"=>"error","message"=>"OTP expired. Please request a new one."]); exit;
    }
    if($row['attempts'] >= 5){
        echo json_encode(["status"=>"error","message"=>"Too many wrong attempts. Request a new OTP."]); exit;
    }

    if(!password_verify($otp, $row['otp_hash'])){
        $conn->query("UPDATE otp_verifications SET attempts = attempts + 1 WHERE id=".(int)$row['id']);
        echo json_encode(["status"=>"error","message"=>"Invalid OTP"]); exit;
    }

    $token = bin2hex(random_bytes(16));
    $conn->query("UPDATE otp_verifications
                  SET verified=1, token='$token', token_expires_at = NOW() + INTERVAL 12 HOUR
                  WHERE id=".(int)$row['id']);
    echo json_encode(["status"=>"verified","token"=>$token]);
    exit;
}


if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='insert_kot'){
    
    $order_ref = isset($_GET['order_ref']) ? $conn->real_escape_string($_GET['order_ref']) : '';
    $mobile = isset($_GET['mobile']) ? $conn->real_escape_string($_GET['mobile']) : '';
    $customer_name = isset($_GET['customer_name']) ? $conn->real_escape_string(trim($_GET['customer_name'])) : '';

    if(empty($order_ref)) {
        header('Content-Type:application/json');
        echo json_encode(["status" => "error", "message" => "Missing order reference"]);
        exit;
    }

        // ===== Subscription check: block orders after 7 days grace =====
    $rc = $conn->query("SELECT date_of_renewal FROM company WHERE id=1 LIMIT 1");
    if($rc && $rrow = $rc->fetch_assoc()){
        $rd = $rrow['date_of_renewal'];
        if(!empty($rd) && strpos($rd,'0000') !== 0){
            $lastDay = (new DateTime($rd))->modify('+7 days');
            $todayD  = new DateTime('today');
            if($todayD > $lastDay){
                header('Content-Type:application/json');
                echo json_encode(["status"=>"error","message"=>"Subscription expired. Please contact administration."]);
                exit;
            }
        }
    }
        

        // Self orders must carry a valid, unexpired OTP token for this mobile
    if(($_GET['self_order'] ?? '') === '1'){
        $tok = $conn->real_escape_string($_GET['otp_token'] ?? '');
        $mob = $conn->real_escape_string($mobile);
        $cc  = $conn->real_escape_string($client_code);
        $t = $conn->query("SELECT id FROM otp_verifications
                           WHERE token='$tok' AND mobile='$mob' AND client_code='$cc'
                             AND verified=1 AND token_expires_at > NOW() LIMIT 1");
        if($tok === '' || !$t || $t->num_rows == 0){
            header('Content-Type:application/json');
            echo json_encode(["status"=>"error","message"=>"Mobile not verified"]); exit;
        }
    }


        // Block orders for tables with Online Order OFF (customer QR orders only)
    if(($_GET['self_order'] ?? '') === '1'){
        foreach($post_decode_f as $p){
            $tn = $conn->real_escape_string($p['table_name']);
            $chk = $conn->query("SELECT id FROM tables WHERE table_name='".$tn."' AND branch='".$conn->real_escape_string($branch)."' AND online_order=0 LIMIT 1");
            if($chk && $chk->num_rows > 0){
                header('Content-Type:application/json');
                echo json_encode(["status"=>"error","message"=>"Online ordering is not available for this table"]); exit;
            }
            break; // all items are for the same table
        }
    }

       // Block customer orders on a seating table that is already occupied by someone else
    if(($_GET['self_order'] ?? '') === '1'){
        foreach($post_decode_f as $p){
            if(preg_match('/^table\b/i', trim($p['table_name']))){
                $tn = $conn->real_escape_string($p['table_name']);
                $bn = $conn->real_escape_string($branch);
                $occ = $conn->query("SELECT id FROM tables
                    WHERE table_name='".$tn."' AND branch='".$bn."' AND table_booked_status=1 LIMIT 1");
                if($occ && $occ->num_rows > 0){
                    // the same customer (same mobile) may add to their own running order
                    $own = $conn->query("SELECT id FROM kot
                        WHERE table_name='".$tn."' AND branch='".$bn."'
                        AND kot_status=0 AND is_self_order=1 AND mobile='".$mobile."' LIMIT 1");
                    if(!$own || $own->num_rows == 0){
                        header('Content-Type:application/json');
                        echo json_encode(["status"=>"error","message"=>"Table is already occupied"]); exit;
                    }
                }
            }
            break; // all items are for the same table
        }
    }

    $is_self_order = (($_GET['self_order'] ?? '') === '1') ? 1 : 0;
    
    $kot_date = date('Y-m-d'); 
    $kot_time = date('H:i:s');
	
    // Get the sr_no starts
    $sql_srno = "SELECT * FROM kot WHERE branch = '".$branch."' AND kot_date = '".$kot_date."' group by order_ref";
    $result_srno = $conn->query($sql_srno);
    $day_srno = $result_srno->num_rows + 1;
    
    $table_name = ""; 

    // 🛡️ START TRANSACTION to keep batch safe
    $conn->begin_transaction();

    try {
        foreach($post_decode_f as $post_decode){
            $group_name = $conn->real_escape_string($post_decode['group_name']);
            $table_name = $conn->real_escape_string($post_decode['table_name']);
            $item_name = $conn->real_escape_string($post_decode['item_name']);
            $remark_prod = $conn->real_escape_string($post_decode['remark_prod']);
            $item_qty = $conn->real_escape_string($post_decode['item_qty']);
            $item_price = $conn->real_escape_string($post_decode['item_price']);
            $service_type_name = $conn->real_escape_string($post_decode['service_type_name']);
            // Fall back to per-item mobile if it wasn't passed as a query param
            if(empty($mobile) && isset($post_decode['mobile'])){
                $mobile = $conn->real_escape_string($post_decode['mobile']);
            }
            if(empty($customer_name) && isset($post_decode['customer_name'])){
                $customer_name = $conn->real_escape_string(trim($post_decode['customer_name']));
            }
            $total_amount = $item_qty * $item_price;
            
            if(empty($item_name)) continue;

            // 🛑 DUPLICATE GUARD PER ITEM: Check if this item_name + order_ref already exists
            $check_item_dup = $conn->query("
                SELECT id FROM kot 
                WHERE order_ref = '".$order_ref."' 
                AND item_name = '".$item_name."' 
                AND branch = '".$branch."' 
                LIMIT 1
            ");

            // If this item already exists under this order reference, skip inserting it again!
            if($check_item_dup && $check_item_dup->num_rows > 0) {
                continue; 
            }

            $groups_query = "select * from groups where item_name='".$group_name."' and FIND_IN_SET('".$branch."', branch)";
            $groups_result = $conn->query($groups_query);
            $group_data = $groups_result->fetch_object();
            $course_name = $group_data ? $group_data->course_name : '';
            
            $items_query = "select * from items where item_name='".$item_name."' and FIND_IN_SET('".$branch."', branch) ";
            if($service_type_name != ''){
                $items_query = "select * from items where item_name='".$item_name."' and FIND_IN_SET('".$branch."', branch) and service_type_name='".$service_type_name."'";
            }
            $items_result = $conn->query($items_query);
            $items_data = $items_result->fetch_object();
            
            $item_taxable_price = $items_data ? $items_data->item_taxable_price : 0;
            $item_tax = $items_data ? $items_data->item_tax : 0;
            
            $item_tax_value = ($item_taxable_price * $item_tax) / 100;
            $total_taxable_value = $item_taxable_price * $item_qty;
            $total_tax_value = $item_tax_value * $item_qty;
            
            $sql = "insert into kot(
                table_name, mobile, customer_name, group_name, item_name, item_qty, item_price, total_amount, 
                remark_prod, order_ref, kot_date, kot_time, branch, kot_running_status, 
                course_name, kot_updated_by_name, item_taxable_price, item_tax, 
                item_tax_value, total_taxable_value, total_tax_value, day_srno, service_type_name, is_self_order
                ) values(
                '".$table_name."', '".$mobile."', '".$customer_name."', '".$group_name."', '".$item_name."', '".$item_qty."', '".$item_price."', '".$total_amount."', 
                '".$remark_prod."', '".$order_ref."', '".$kot_date."', '".$kot_time."', '".$branch."', '1', 
                '".$course_name."', '".$username."', '".$item_taxable_price."', '".$item_tax."', 
                '".$item_tax_value."', '".$total_taxable_value."', '".$total_tax_value."', '".$day_srno."', '".$service_type_name."', '".$is_self_order."'
            )";

            $result = $conn->query($sql);
            if(!$result){
                throw new Exception("MYSQL ERROR : " . $conn->error);
            }

            if(trim($remark_prod) != ''){
                $checkNote = $conn->query("
                    SELECT id FROM special_notes
                    WHERE item_name='".$item_name."'
                    AND note='".$remark_prod."'
                    AND branch='".$branch."'
                    LIMIT 1
                ");

                if($checkNote->num_rows == 0){
                    $conn->query("
                        INSERT INTO special_notes(item_name,note,branch,status)
                        VALUES('".$item_name."','".$remark_prod."','".$branch."',1)
                    ");
                }
            }
        }
        
        // Update table booking status
        if(!empty($table_name)){
            $sql_table = "update tables set table_booked_status=1 where table_name='".$table_name."' and branch='".$branch."'";
            $conn->query($sql_table);
        }

        $conn->commit();

        header('Content-Type:application/json');
        echo json_encode(["status" => "success"]);
        exit;

    } catch (Exception $e) {
        $conn->rollback();
        header('Content-Type:application/json');
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
        exit;
    }
}


// ================= CUSTOMER CANCEL (self order) =================
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='customer_cancel_kot'){
    header('Content-Type: application/json');

    $mob = $conn->real_escape_string(preg_replace('/\D/', '', $_GET['mobile'] ?? ''));
    $tok = $conn->real_escape_string($_GET['otp_token'] ?? '');
    $cc  = $conn->real_escape_string($client_code);
    $bn  = $conn->real_escape_string($branch);

    // 1. Customer must hold a valid OTP token for this mobile
    $t = $conn->query("SELECT id FROM otp_verifications
                       WHERE token='$tok' AND mobile='$mob' AND client_code='$cc'
                         AND verified=1 AND token_expires_at > NOW() LIMIT 1");
    if($tok === '' || !$t || $t->num_rows == 0){
        echo json_encode(["status"=>"error","message"=>"Mobile not verified"]); exit;
    }

    // 2. Remark is required
    $remark_c = trim($post_decode_f['remark'] ?? '');
    if($remark_c === ''){
        echo json_encode(["status"=>"error","message"=>"Please enter a reason"]); exit;
    }
    $remark_c  = $conn->real_escape_string($remark_c);
    $cancel_by = $conn->real_escape_string('Customer: '.trim($post_decode_f['customer_name'] ?? $mob));

    // 3. Scope: single item (kot_id) or whole KOT (order_ref)
    $scope = $post_decode_f['scope'] ?? 'item';
    if($scope === 'kot'){
        $oref  = $conn->real_escape_string($post_decode_f['order_ref'] ?? '');
        $where = "order_ref='$oref'";
    } else {
        $where = "id=".(int)($post_decode_f['kot_id'] ?? 0);
    }

    // 4. Only this customer's own self-order rows still running
    $q = $conn->query("SELECT id, table_name, kot_running_status FROM kot
                       WHERE $where AND mobile='$mob' AND is_self_order=1
                         AND kot_status=0 AND branch='$bn'");

    $cancelled = 0; $pending = 0; $skipped = 0; $tables = [];
    if($q){
        while($r = $q->fetch_assoc()){
            $st  = (int)$r['kot_running_status'];
            $rid = (int)$r['id'];

            if($st >= 4){ $skipped++; continue; } // served or already cancelled/waiting

            if($st == 1){
                // not accepted yet -> cancel directly
                $conn->query("UPDATE kot SET
                    kot_running_status=5,
                    cancel_approval_status=0,
                    remark_prod='$remark_c',
                    kot_cancel_by='$cancel_by',
                    cancel_time='".$kot_running_time."'
                    WHERE id=$rid");
                $cancelled++;
            } else {
                // accepted/ready -> waiting for admin approval
                $conn->query("UPDATE kot SET
                    kot_running_status=5,
                    cancel_approval_status=1,
                    remark_prod='$remark_c',
                    kot_cancel_by='$cancel_by',
                    cancel_time='".$kot_running_time."'
                    WHERE id=$rid");
                $pending++;
            }
            $tables[$r['table_name']] = true;
        }
    }

    // 5. Free the table if nothing active is left
    foreach(array_keys($tables) as $tn){
        $tn_e = $conn->real_escape_string($tn);
        $c = $conn->query("SELECT COUNT(*) AS total FROM kot
                           WHERE table_name='$tn_e' AND branch='$bn'
                             AND kot_status=0 AND kot_running_status != 5");
        $cr = $c ? $c->fetch_assoc() : null;
        if($cr && (int)$cr['total'] == 0){
            $conn->query("UPDATE tables SET table_booked_status=0
                          WHERE table_name='$tn_e' AND branch='$bn'");
        }
    }

    echo json_encode([
        "status"=>"success",
        "cancelled"=>$cancelled,
        "pending_approval"=>$pending,
        "skipped"=>$skipped
    ]);
    exit;
}


/* ================= DISCOUNT APPROVAL INSERT ================= */
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='discount_insert'){

    $rawData = file_get_contents("php://input");
    $data = json_decode($rawData, true);

    $table_name       = $data['table'];
    $subtotal         = $data['subtotal'];
    $discount_percent = $data['discount_percent'];
    $discount_amount  = $data['discount_amount'];
    $net_pay          = $data['net_pay'];
    $approval         = $data['approval'];
    $updated_by       = $data['updated_by'];
    $branch           = $data['branch'];
// Add this guard at the top of discount_insert, before the duplicate check:
if(empty($table_name) || floatval($subtotal) <= 0) {
    echo json_encode(["status" => "invalid"]);
    exit;
}
	// 🔒 DUPLICATE CHECK — block same table+discount within 10 seconds
$check = $conn->query("
    SELECT id FROM disc_approvals
    WHERE table_name='$table_name'
      AND branch='$branch'
      AND discount_percent='$discount_percent'
      AND approval_status='Pending'
      AND created_at >= NOW() - INTERVAL 10 SECOND
");
if($check->num_rows > 0){
    $existing = $check->fetch_assoc();
    echo json_encode(["status"=>"exists","id"=>$existing['id']]);
    exit;
}

    $sql = "INSERT INTO disc_approvals
        (table_name, subtotal, discount_percent, discount_amount, net_pay, approval_status, approved_by, branch)
        VALUES
        ('$table_name','$subtotal','$discount_percent','$discount_amount','$net_pay','$approval','$updated_by','$branch')";

    $conn->query($sql);
    $inserted_id = $conn->insert_id;  // 🔥 get the new row ID

    echo json_encode(["status" => "success", "id" => $inserted_id]);
    exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='billing_submit'){
    $kot_date=date('Y-m-d');$invoice_time=date('H:i:s');
	$invoice_date=date('Y-m-d');
	$master_data="sales";
	$payment_mode_type="credit";
	$created_date=date('Y-m-d');
	$created_date_time=date('Y-m-d H:i:s');
	$rawData = file_get_contents("php://input");
	// Decode JSON
	$data = json_decode($rawData, true);

		// Access individual fields
	$transaction_number=$data['transaction_number'];
	$customer_id=$data['customer_id'];
	$table_id = $data['table_id'];
	$table_name = $data['table_name'];
	$customer_name = $data['customer_name'];
	$service_type_name = $data['service_type_name'];
	$customer_mobile = $data['customer_mobile'];
	$customer_gstin = $data['customer_gstin'];
	$customer_address = $data['customer_address'];
	$bill_reference = $data['bill_reference'];
	$adjust_amount = $data['round_off'];
	$discount = $data['discount'];
	$coupon_code = $data['coupon_code'];
	$coupon_discount = $data['coupon_discount'];
	$cash = $data['cash'];
	$online_cash = $data['online_cash'];
	$paid_amount=$cash+$online_cash;
	$payment_mode = $data['payment_mode'];
	$subtotal = $data['subtotal'];
	$discount_amount = $data['discount_amount'];
	$grand_total = $data['grand_total'];
	$total_items = $data['total_items'];
	$kot_items = $data['kot_items'];
	$invoice_additional_per = $data['additional_charge'];
	$invoice_additional_charges = $data['additional_charge_amount'];

    // Fill customer name/mobile from the self-order KOT if the cashier left them empty
    if($table_name != ''){
        $kq = $conn->query("SELECT customer_name, mobile FROM kot
            WHERE table_name='".$conn->real_escape_string($table_name)."'
            AND branch='".$conn->real_escape_string($branch)."'
            AND kot_status=0 AND is_self_order=1 AND mobile!=''
            ORDER BY id ASC LIMIT 1");
        if($kq && $kr = $kq->fetch_assoc()){
            if(trim($customer_name) == '')   $customer_name   = $kr['customer_name'];
            if(trim($customer_mobile) == '') $customer_mobile = $kr['mobile'];
        }
    }
    $customer_name = $conn->real_escape_string($customer_name);

    if($table_name!=''){
		
		foreach ($kot_items as $item) {
		
		$items_query = "select * from items where item_name='".$item['item_name']."' and FIND_IN_SET('".$branch."', branch) ";
		if($service_type_name==''){$service_type_name=$item['service_type_name'];}
		if($service_type_name!=''){
		$items_query = "select * from items where item_name='".$item['item_name']."' and FIND_IN_SET('".$branch."', branch) and service_type_name='".$service_type_name."'";
		}
		
		$items_result = $conn->query($items_query);
		$items_data=$items_result->fetch_object();
		
		if(!$items_data){
			$r = $conn->query("select * from items where item_name='".$conn->real_escape_string($item['item_name'])."' and FIND_IN_SET('".$branch."', branch)");
			$items_data = $r ? $r->fetch_object() : null;
		}
		
		$item_taxable_price=$items_data->item_taxable_price;   
		$item_tax=$items_data->item_tax; 
		// Tax value for one item
		$item_tax_value=($item_taxable_price * $item_tax) / 100;
		// Total taxable value (for all quantities)
		$invoice_taxable+=$item_taxable_price * $item['item_qty'];
		// Total tax value (for all quantities)
		$invoice_tax_amt+=$item_tax_value * $item['item_qty'];
		$invoice_cgst_amt+=round(($item_tax_value * $item['item_qty'])/2,2);
		$invoice_sgst_amt+=round(($item_tax_value * $item['item_qty'])/2,2);
		}
		
    	$sql_n = "INSERT INTO transactions_list (transaction_number,table_name,customer_id, customer_name, customer_mobile, gstin_number, billing_adress, invoice_disc_per, coupon_code, coupon_discount, payment_mode, subtotal, invoice_disc_amt, invoice_value,master_data,created_date, created_date_time,invoice_date,branch,updated_by_name,invoice_time,invoice_additional_per,invoice_additional_charges,invoice_taxable,invoice_tax_amt,invoice_cgst_amt,invoice_sgst_amt,payment_mode_type,bill_reference,adjust_amount,cash,online_cash,paid_amount,service_type_name) values('".$transaction_number."','".$table_name."', '".$customer_id."', '".$customer_name."', '".$customer_mobile."', '".$customer_gstin."', '".$customer_address."', '".$discount."', '".$coupon_code."', '".$coupon_discount."', '".$payment_mode."', '".$subtotal."', '".$discount_amount."', '".$grand_total."', '".$master_data."','".$created_date."','".$created_date_time."','".$created_date."','".$branch."','".$username."','".$invoice_time."','".$invoice_additional_per."','".$invoice_additional_charges."','".$invoice_taxable."','".$invoice_tax_amt."','".$invoice_cgst_amt."','".$invoice_sgst_amt."','".$payment_mode_type."','".$bill_reference."','".$adjust_amount."','".$cash."','".$online_cash."','".$paid_amount."','".$service_type_name."')";
	    $conn->query($sql_n);
    }

        	// ================= INSERT SALES ITEMS =================
foreach ($kot_items as $item) {

    // Get Group & Course
    $groups_query = "SELECT * FROM groups
        WHERE item_name='".$conn->real_escape_string($item['group_name'])."'
        AND FIND_IN_SET('".$branch."',branch)";
    $groups_result = $conn->query($groups_query);
    $group_data = $groups_result->fetch_object();

    $course_name = $group_data->course_name;

    // Origin Share
    $courses_query = "SELECT * FROM courses
        WHERE item_name='".$course_name."'";
    $courses_result = $conn->query($courses_query);
    $courses_data = $courses_result->fetch_object();

    $origin_share_in_sale = $courses_data->origin_share_in_sale;

    // Item Master
    
	
	$items_query = "select * from items where item_name='".$item['item_name']."' and FIND_IN_SET('".$branch."', branch) ";
	if($service_type_name==''){$service_type_name=$item['service_type_name'];}
		if($service_type_name!=''){
		$items_query = "select * from items where item_name='".$item['item_name']."' and FIND_IN_SET('".$branch."', branch) and service_type_name='".$service_type_name."'";
		}
	
		$items_result = $conn->query($items_query);
    $items_data = $items_result->fetch_object();

    if(!$items_data){
        $r = $conn->query("select * from items where item_name='".$conn->real_escape_string($item['item_name'])."' and FIND_IN_SET('".$branch."', branch)");
        $items_data = $r ? $r->fetch_object() : null;
    }

    $qty = (float)$item['item_qty'];

    // Original Menu Price (GST Included)
    $item_price = (float)$items_data->item_price;

    // GST %
    $tax = (float)$items_data->item_tax;

    // Original Taxable Price
    $taxable_price = (float)$items_data->item_taxable_price;

    // Tax for one item
    $tax_value = round($taxable_price * $tax / 100,2);

    // Totals
    $total_taxable = round($taxable_price * $qty,2);
    $total_tax = round($tax_value * $qty,2);
    $subtotal = round($item_price * $qty,2);

    $origin_share_amt_in_sale =
        round($subtotal * ($origin_share_in_sale/100),2);

    $item_day_srno = $conn->real_escape_string($item['day_srno']);

    $sql = "
    INSERT INTO store_details
    (
        transaction_number,
        customer_id,
        table_name,
        item_name,
        item_qty,

        item_taxable_price,
        item_tax,
        item_tax_value,

        item_price,

        total_taxable_value,
        total_tax_value,
        subtotal,

        created_date,
        created_date_time,
        invoice_date,
        invoice_time,

        branch,
        updated_by_name,

        `group`,
        course_name,
        master_data,

        origin_share_in_sale,
        origin_share_amt_in_sale,

        kot_day_srno,
        bill_reference,service_type_name
    )
    VALUES
    (
        '$transaction_number',
        '$customer_id',
        '$table_name',
        '".$conn->real_escape_string($item['item_name'])."',
        '$qty',

        '$taxable_price',
        '$tax',
        '$tax_value',

        '$item_price',

        '$total_taxable',
        '$total_tax',
        '$subtotal',

        '$created_date',
        '$created_date_time',
        '$created_date',
        '$invoice_time',

        '$branch',
        '$username',

        '".$conn->real_escape_string($item['group_name'])."',
        '$course_name',
        'sales',

        '$origin_share_in_sale',
        '$origin_share_amt_in_sale',

        '$item_day_srno',
        '$bill_reference','$service_type_name'
    )";

    $conn->query($sql);
}

        $sql = "update kot set kot_status=1,cancel_approval_status=0 where table_name='".$table_name."' and branch='".$branch."'";
	    $result = $conn->query($sql);

        $sql = "update tables set table_booked_status=0 where table_name='".$table_name."' and branch='".$branch."'";
	    $result = $conn->query($sql);

		header('Content-Type:application/json');
		$data="success";	
		echo json_encode(["status"=>$data]);exit;
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='payment_submit'){
	$master_data="payments";
	$created_date=date('Y-m-d');
	$created_date_time=date('Y-m-d H:i:s');
	$rawData = file_get_contents("php://input");
	// Decode JSON
	$data = json_decode($rawData, true);

		// Access individual fields
	$transaction_number=$data['transaction_number'];	
	$invoice_date = $data['invoice_date'];
	$invoice_time = $data['invoice_time'];
	$payment_mode = $data['payment_mode'];
	$payment_mode_type = $data['payment_mode_type'];
	$customer_id = $data['customer_id'];
		$accounts_query = "select * from accounts where id='".$customer_id."'";
		$accounts_result = $conn->query($accounts_query);
		$accounts_data=$accounts_result->fetch_object();
	$customer_name = $accounts_data->account_name;
	$customer_mobile = $accounts_data->mobile_number;
	$billing_adress = $accounts_data->address;
	$cash = isset($data['cash']) ? (int)round($data['cash']) : 0;
$online_cash = isset($data['online_cash']) ? (int)round($data['online_cash']) : 0;

$paid_amount = $cash + $online_cash;

$invoice_time = !empty($data['invoice_time']) 
? $data['invoice_time'] 
: date('H:i:s');

$payment_mode_type = $data['payment_mode_type'] ?? '';
	$subtotal = $paid_amount;
	$invoice_value = $paid_amount;
	$remark = $data['remark'];
	$updated_by_name = $data['updated_by_name'];
	$branch = $data['branch'];
	
    if($customer_id!='' && $paid_amount>0 && $payment_mode_type!=''){		
    	$sql_n = "insert into transactions_list(transaction_number,invoice_date,invoice_time,payment_mode,payment_mode_type,customer_id,customer_name,customer_mobile,billing_adress,master_data,subtotal,invoice_value,cash,online_cash,paid_amount,remark,updated_by_name,created_date,created_date_time,branch) values('".$transaction_number."','".$invoice_date."','".$invoice_time."','".$payment_mode."','".$payment_mode_type."','".$customer_id."','".$customer_name."','".$customer_mobile."','".$billing_adress."','".$master_data."','".$subtotal."','".$invoice_value."','".$cash."','".$online_cash."','".$paid_amount."','".$remark."','".$updated_by_name."','".$created_date."','".$created_date_time."','".$branch."')";
	    $conn->query($sql_n);
    }
		header('Content-Type:application/json');
		$data="success";	
		echo json_encode(["status"=>$data]);exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='payment_update'){
	$master_data="payments";
	$created_date=date('Y-m-d');
	$created_date_time=date('Y-m-d H:i:s');
	$rawData = file_get_contents("php://input");
	// Decode JSON
	$data = json_decode($rawData, true);

		// Access individual fields
	$transaction_number=$data['transaction_number'];	
	$invoice_date = $data['invoice_date'];
	$invoice_time = $data['invoice_time'];
	$payment_mode = $data['payment_mode'];
	$payment_mode_type = $data['payment_mode_type'];
	$customer_id = $data['customer_id'];
		$accounts_query = "select * from accounts where id='".$customer_id."'";
		$accounts_result = $conn->query($accounts_query);
		$accounts_data=$accounts_result->fetch_object();
	$customer_name = $accounts_data->account_name;
	$customer_mobile = $accounts_data->mobile_number;
	$billing_adress = $accounts_data->address;
	$cash = (int)round($data['cash']);
$online_cash = (int)round($data['online_cash']);
$paid_amount = $cash + $online_cash;
	$subtotal = $paid_amount;
	$invoice_value = $paid_amount;
	$remark = $data['remark'];
	$updated_by_name = $data['updated_by_name'];
	$branch = $data['branch'];
	
    if($customer_id!=''){		
    	$sql_n = "UPDATE transactions_list SET invoice_date = '".$invoice_date."',
		  invoice_time = '".$invoice_time."',
		  payment_mode = '".$payment_mode."',
		  payment_mode_type = '".$payment_mode_type."',
		  customer_id = '".$customer_id."',
		  customer_name = '".$customer_name."',
		  customer_mobile = '".$customer_mobile."',
		  billing_adress = '".$billing_adress."',
		  master_data = '".$master_data."',
		  subtotal = '".$subtotal."',
		  invoice_value = '".$invoice_value."',
		  cash = '".$cash."',
		  online_cash = '".$online_cash."',
		  paid_amount = '".$paid_amount."',
		  remark = '".$remark."',
		  updated_by_name = '".$updated_by_name."',
		  created_date = '".$created_date."',
		  created_date_time = '".$created_date_time."',
		  branch = '".$branch."'
		WHERE transaction_number = '".$transaction_number."'";
	    $conn->query($sql_n);
    }
		header('Content-Type:application/json');
		$data="success";	
		echo json_encode(["status"=>$data]);exit;
}


if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_totals_to_dashboard'){
    $arr_store_details=[];
    $arr_table_details=[];	  

	$sql_sales = "
SELECT COALESCE(SUM(invoice_value),0) AS total_paid
FROM transactions_list 
WHERE CONCAT(invoice_date,' ',COALESCE(invoice_time,'00:00:00'))
BETWEEN '$from_date' AND '$to_date'
AND branch='$branch'
AND master_data='sales'
AND cancel_status=0
";
	$result_sales = $conn->query($sql_sales);
	$total_sales = 0;
	if($result_sales && $row_sales = $result_sales->fetch_assoc()){
		$total_sales = $row_sales['total_paid']; // default to 0 if null
	}
	
	$sql_payment_credit = "
SELECT COALESCE(SUM(paid_amount),0) AS total_paid
FROM transactions_list 
WHERE CONCAT(invoice_date,' ',COALESCE(invoice_time,'00:00:00'))
BETWEEN '$from_date' AND '$to_date'
AND branch='$branch'
AND master_data='payments'
AND payment_mode_type='credit'
AND cancel_status=0
";
	$result_payment_credit = $conn->query($sql_payment_credit);
	$total_payment_credit = 0;
	if($result_payment_credit && $row_payment_credit = $result_payment_credit->fetch_assoc()){
		$total_payment_credit = $row_payment_credit['total_paid']; // default to 0 if null
	}
	
	$sql_payment_debit = "
SELECT COALESCE(SUM(paid_amount),0) AS total_paid
FROM transactions_list 
WHERE CONCAT(invoice_date,' ',COALESCE(invoice_time,'00:00:00'))
BETWEEN '$from_date' AND '$to_date'
AND branch='$branch'
AND master_data='payments'
AND payment_mode_type='debit'
AND cancel_status=0
";
	$result_payment_debit = $conn->query($sql_payment_debit);
	$total_payment_debit = 0;
	if($result_payment_debit && $row_payment_debit = $result_payment_debit->fetch_assoc()){
		$total_payment_debit = $row_payment_debit['total_paid']; // default to 0 if null
	}
	
	$profit_and_loss=($total_sales+$total_payment_credit)-$total_payment_debit;
	
	
	    // 🗓️ Get date boundaries
    $currentMonthStart  = date('Y-m-01');
    $previousMonthStart = date('Y-m-01', strtotime('-1 month'));
    $previousMonthEnd   = date('Y-m-t', strtotime('-1 month'));
    $beforePrevStart    = date('Y-m-01', strtotime('-2 month'));
    $beforePrevEnd      = date('Y-m-t', strtotime('-2 month'));
    $currentMonthEnd    = date('Y-m-t');
	$current_total=0;$previous_total=0;$before_prev_total=0;

    // 🧾 Query for Current Month Sales
    $sql_current = "
        SELECT COALESCE(SUM(invoice_value), 0) AS total_sales
        FROM transactions_list
        WHERE invoice_date BETWEEN '$currentMonthStart' AND '$currentMonthEnd'
          AND branch = '$branch'
          AND master_data = 'sales'
          AND cancel_status = 0
    ";
    $result_current = $conn->query($sql_current);
     if($result_current && $row = $result_current->fetch_assoc()){
      $current_total = $row['total_sales'];
	 }
    // 🧾 Query for Previous Month Sales
    $sql_previous = "
        SELECT COALESCE(SUM(invoice_value), 0) AS total_sales
        FROM transactions_list
        WHERE invoice_date BETWEEN '$previousMonthStart' AND '$previousMonthEnd'
          AND branch = '$branch'
          AND master_data = 'sales'
          AND cancel_status = 0
    ";
    $result_previous = $conn->query($sql_previous);
      if($result_previous && $row = $result_previous->fetch_assoc()){
        $previous_total=$row['total_sales'];
	}
    // 🧾 Query for Month Before Previous
    $sql_before_prev = "
        SELECT COALESCE(SUM(invoice_value), 0) AS total_sales
        FROM transactions_list
        WHERE invoice_date BETWEEN '$beforePrevStart' AND '$beforePrevEnd'
          AND branch = '$branch'
          AND master_data = 'sales'
          AND cancel_status = 0
    ";
    $result_before_prev = $conn->query($sql_before_prev);
      if($result_before_prev && $row = $result_before_prev->fetch_assoc()){
        $before_prev_total=$row['total_sales'];
	  }
	  
	  $sql_store_details = "SELECT item_name,SUM(item_qty) AS total_qty,SUM(subtotal) AS total_subtotal FROM store_details WHERE CONCAT(invoice_date,' ',IFNULL(invoice_time,'00:00:00')) BETWEEN '".$from_date."' AND '".$to_date."' AND branch = '".$branch."' AND master_data = 'sales' AND cancel_status = 0 GROUP BY item_name ORDER BY item_name ASC";

	$result_store_details = $conn->query($sql_store_details);
	if ($result_store_details->num_rows > 0) {
		while($data_store_details = $result_store_details->fetch_assoc()) {	
		$arr_store_details[]=$data_store_details;
			}
	}
	
	$sql_table_details = "SELECT table_name,SUM(invoice_value) AS invoice_value FROM transactions_list WHERE CONCAT(invoice_date,' ',IFNULL(invoice_time,'00:00:00')) BETWEEN '".$from_date."' AND '".$to_date."' AND branch = '".$branch."' AND master_data = 'sales' AND cancel_status = 0 GROUP BY table_name ORDER BY table_name ASC";

	$result_table_details = $conn->query($sql_table_details);
	if ($result_table_details->num_rows > 0) {
		while($data_table_details = $result_table_details->fetch_assoc()) {	
		$arr_table_details[]=$data_table_details;
			}
	}

	
	
	header('Content-Type:application/json');
	echo json_encode(["status"=>"success","total_sales"=>$total_sales,"total_payment_credit"=>$total_payment_credit,"total_payment_debit"=>$total_payment_debit,"profit_and_loss"=>$profit_and_loss,"current_month" => [
            "month" => date("F Y"),
            "total_sales" => $current_total
        ],
        "previous_month" => [
            "month" => date("F Y", strtotime('-1 month')),
            "total_sales" => $previous_total
        ],
        "before_previous_month" => [
            "month" => date("F Y", strtotime('-2 month')),
            "total_sales" => $before_prev_total
        ],"arr_store_details"=>$arr_store_details,"arr_table_details"=>$arr_table_details ]);	
}






if ($key == 'dzital_key' && $pswd == 'Hibujji@123' && $transac == 'get_ingredient_report') {

    $branch     = $_GET['branch'];
    $from_date = $_GET['from_date'];
    $to_date   = $_GET['to_date'];
    $supplier  = $_GET['supplier']; // optional
    $item      = $_GET['item'];     // optional

  $sql = "
    SELECT
        sd.invoice_date,
        a.account_name AS supplier_name,
        sd.product_name,
        sd.item_qty,
        sd.item_price,
		sd.item_tax_value,
        sd.subtotal,
        sd.bill_reference,
        sd.transaction_number
    FROM store_details sd
    LEFT JOIN accounts a ON a.id = sd.customer_id
    WHERE sd.master_data = 'purchase'
      AND sd.cancel_status = 0
      AND sd.branch = '$branch'
      AND sd.invoice_date BETWEEN '$from_date' AND '$to_date'
";


  if (!empty($supplier) && $supplier !== 'all') {
    $sql .= " AND a.id = '$supplier'";
}



    if ($item != '' && $item != 'all') {
        $sql .= " AND item_name = '$item'";
    }

    $sql .= " ORDER BY invoice_date DESC";

    $result = $conn->query($sql);

    $arr = [];
    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $arr[] = $row;
        }
    }

    echo json_encode([
        "status" => "success",
        "data" => $arr
    ]);
    exit;
}
/* ================= DISCOUNT APPROVAL UPDATE ================= */
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='discount_update'){

    $rawData = file_get_contents("php://input");
    $data = json_decode($rawData, true);

    $id          = $data['id'];
    $approval    = $data['approval'];
    $updated_by  = $data['updated_by'];

    $sql = "UPDATE disc_approvals 
        SET approval_status='$approval',
            approved_by='$updated_by'
        WHERE id='$id'";

    $conn->query($sql);

    echo json_encode(["status" => "updated"]);
    exit;
}
// ================= INGREDIENT OUTSTANDING =================
if ($key == 'dzital_key' && $pswd == 'Hibujji@123' && $transac == 'get_ingredient_outstanding') {

    $b = $conn->real_escape_string($_GET['branch']);

    $sql = "
    SELECT MAX(x.product_name) AS product_name,
           (SELECT p.unit FROM products p
             WHERE LOWER(TRIM(p.name)) = x.k AND p.branch='$b' LIMIT 1) AS unit,
           SUM(x.purchase_qty) AS purchase_qty,
           SUM(x.issue_qty)    AS issue_qty,
           SUM(x.sale_qty)     AS sale_qty
    FROM (
        SELECT TRIM(s.product_name) AS product_name,
               LOWER(TRIM(s.product_name)) AS k,
               SUM(CASE WHEN s.master_data='purchase' THEN IFNULL(s.item_qty,0) ELSE 0 END) AS purchase_qty,
               SUM(CASE WHEN s.master_data='issue'    THEN IFNULL(s.item_qty,0) ELSE 0 END) AS issue_qty,
               0 AS sale_qty
        FROM store_details s
        WHERE s.branch='$b' AND s.cancel_status=0
          AND s.master_data IN ('purchase','issue')
          AND IFNULL(s.product_name,'') <> ''
        GROUP BY k
      UNION ALL
        SELECT TRIM(s.item_name), LOWER(TRIM(s.item_name)), 0, 0, SUM(s.item_qty)
        FROM store_details s
        WHERE s.master_data='sales' AND s.cancel_status=0 AND s.branch='$b'
          AND LOWER(TRIM(s.item_name)) IN (SELECT LOWER(TRIM(name)) FROM products)
        GROUP BY LOWER(TRIM(s.item_name))
    ) x
    GROUP BY x.k
    ORDER BY product_name";

    $result = $conn->query($sql);
    $arr = [];
    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $p = (float)$row['purchase_qty'];
            $i = (float)$row['issue_qty'];
            $s = (float)$row['sale_qty'];
            $arr[] = [
                "item_name"    => $row['product_name'],
                "unit"         => $row['unit'] ? $row['unit'] : "",
                "purchase_qty" => $p,
                "issue_qty"    => $i,
                "sale_qty"     => $s,
                "closing_qty"  => $p - ($i + $s)
            ];
        }
    }
    header('Content-Type: application/json');
    echo json_encode($arr);
    exit;
}
// ================= INGREDIENT ITEMWISE =================
if ($key == 'dzital_key' && $pswd == 'Hibujji@123' && $transac == 'get_ingredient_itemwise') {

    $branch     = $_GET['branch'];
    $from_date  = $_GET['from_date'];
    $to_date    = $_GET['to_date'];
    $item       = $_GET['item'];
    $type       = $_GET['type'];

    $sql = "
SELECT
    sd.invoice_date,
    sd.transaction_number,
    sd.product_name,
    sd.item_qty AS qty,
    sd.item_price,
    sd.master_data,
    sd.issue_to,
    p.unit,
    a.account_name AS supplier_name
FROM store_details sd
LEFT JOIN accounts a ON a.id = sd.customer_id
LEFT JOIN products p ON TRIM(LOWER(sd.product_name)) = TRIM(LOWER(p.name)) AND p.branch = sd.branch
WHERE sd.branch='$branch'
AND sd.cancel_status=0
AND sd.master_data IN ('purchase','issue')
AND sd.product_name IS NOT NULL
AND sd.product_name!=''
AND sd.item_qty > 0
AND sd.invoice_date BETWEEN '$from_date' AND '$to_date'
";
    if ($item != 'all') {
        $sql .= " AND TRIM(LOWER(sd.product_name)) = TRIM(LOWER('$item'))";
    }

    if ($type == 'purchase') {
        $sql .= " AND sd.master_data='purchase'";
    }

    if ($type == 'issue') {
        $sql .= " AND sd.master_data='issue'";
    }

    $sql .= " ORDER BY sd.invoice_date DESC";

    $result = $conn->query($sql);
    $arr = [];

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $typeText = $row['master_data'] == 'purchase' ? "Purchase" : "Issue";

            $arr[] = [
                "invoice_date" => $row['invoice_date'],
                "product_name" => $row['product_name'],
                "item_price" => $row['item_price'],
                "qty" => (float)$row['qty'],
                "type" => $typeText,
                "supplier_name" => $row['supplier_name'],
                "issue_to" => $row['issue_to'],
                "unit" => $row['unit'] ? $row['unit'] : "",
                "transaction_number" => $row['transaction_number']
            ];
        }
    }

    header('Content-Type: application/json');
    echo json_encode($arr);
    exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='delete_itemwise_row'){

$transaction_number=$_GET['transaction_number'];

$conn->query("
UPDATE transactions_list 
SET cancel_status=1 
WHERE transaction_number='$transaction_number'
");

$conn->query("
UPDATE store_details 
SET cancel_status=1 
WHERE transaction_number='$transaction_number'
");

echo json_encode(["status"=>"deleted"]);
exit;
}
if ($key == 'dzital_key' && $pswd == 'Hibujji@123' && $transac == 'get_ingredient_ledger') {

    $branch     = $_GET['branch'];
    $item       = $_GET['item'];
    $from_date  = $_GET['from_date'];
    $to_date    = $_GET['to_date'];

    // 🔹 Opening Balance
    $sql_opening = "
        SELECT 
            COALESCE(SUM(CASE WHEN master_data='purchase' THEN item_qty END),0)
            -
            COALESCE(SUM(CASE WHEN master_data='issue' THEN item_qty END),0)
            AS opening_balance
        FROM store_details
        WHERE branch = '$branch'
          AND TRIM(LOWER(product_name)) = TRIM(LOWER('$item'))
          AND cancel_status = 0
          AND invoice_date < '$from_date'
    ";

    $result_opening = $conn->query($sql_opening);
    $row_opening = $result_opening->fetch_assoc();
    $opening_balance = (float)$row_opening['opening_balance'];

    // 🔹 Transactions (With Left Join to fetch product unit)
    $sql = "
        SELECT 
            sd.invoice_date,
            sd.item_qty,
            sd.master_data,
            sd.transaction_number,
            sd.bill_reference,
            sd.issue_to,
            p.unit,
            a.account_name
        FROM store_details sd
        LEFT JOIN accounts a ON a.id = sd.customer_id
        LEFT JOIN products p ON TRIM(LOWER(sd.product_name)) = TRIM(LOWER(p.name)) AND p.branch = sd.branch
        WHERE sd.branch = '$branch'
          AND TRIM(LOWER(sd.product_name)) = TRIM(LOWER('$item'))
          AND sd.cancel_status = 0
          AND sd.invoice_date BETWEEN '$from_date' AND '$to_date'
        ORDER BY sd.invoice_date ASC, sd.id ASC
    ";

    $result = $conn->query($sql);

    $arr = [];
    $running_balance = $opening_balance;

    // Fetch unit to apply to the opening row if transactions might be empty
    $unit_query = "SELECT unit FROM products WHERE TRIM(LOWER(name)) = TRIM(LOWER('$item')) AND branch = '$branch' LIMIT 1";
    $unit_result = $conn->query($unit_query);
    $unit_row = $unit_result ? $unit_result->fetch_assoc() : null;
    $item_unit = $unit_row && $unit_row['unit'] ? $unit_row['unit'] : "";

    // Opening Row
    $arr[] = [
        "transaction_number" => "OPENING",
        "date" => $from_date,
        "particulars" => "Opening Balance",
        "purchase" => "",
        "issue" => "",
        "balance" => $running_balance,
        "unit" => $item_unit
    ];

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {

            $purchase = "";
            $issue = "";
            $current_unit = $row['unit'] ? $row['unit'] : $item_unit;

            if ($row['master_data'] == 'purchase') {
                $purchase = (float)$row['item_qty'];
                $running_balance += $purchase;
            } else {
                $issue = (float)$row['item_qty'];
                $running_balance -= $issue;
            }

            $particular = $row['account_name'] ?: $row['issue_to'];

            $arr[] = [
                "transaction_number" => $row['transaction_number'],
                "date" => $row['invoice_date'],
                "particulars" => $particular ?: "-",
                "purchase" => $purchase,
                "issue" => $issue,
                "balance" => $running_balance,
                "unit" => $current_unit
            ];
        }
    }

    header('Content-Type: application/json');
    echo json_encode($arr);
    exit;
}
// ================= FINAL ACCOUNT LEDGER =================

if ($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_account_ledger'){

$branch=$_GET['branch'];
$account=$_GET['account'];
$from_date=$_GET['from_date'];
$to_date=$_GET['to_date'];

$account_filter="";

if($account!='all'){
$account_filter=" AND t.customer_id='$account'";
}

/* ================= OPENING BALANCE ================= */

$sql_open="

SELECT COALESCE(SUM(credit)-SUM(debit),0) opening_balance

FROM(

/* PURCHASE CREDIT */

SELECT SUM(invoice_value) credit,0 debit

FROM transactions_list t

WHERE t.master_data='purchase'
AND t.cancel_status=0
AND t.branch='$branch'
AND t.customer_id>0
AND t.invoice_date<'$from_date'

$account_filter


UNION ALL


/* RECEIPT CREDIT */

SELECT SUM(paid_amount),0

FROM transactions_list t

WHERE t.master_data='payments'
AND t.payment_mode_type='credit'
AND t.cancel_status=0
AND t.branch='$branch'
AND t.customer_id>0
AND t.invoice_date<'$from_date'

$account_filter


UNION ALL


/* SALES DEBIT */

SELECT 0,SUM(invoice_value)

FROM transactions_list t

WHERE t.master_data='sales'
AND t.payment_mode_type='credit'
AND t.cancel_status=0
AND t.branch='$branch'
AND t.customer_id>0
AND t.invoice_date<'$from_date'

$account_filter


UNION ALL


/* PAYMENT DEBIT */

SELECT 0,SUM(paid_amount)

FROM transactions_list t

WHERE t.master_data='payments'
AND t.payment_mode_type='debit'
AND t.cancel_status=0
AND t.branch='$branch'
AND t.customer_id>0
AND t.invoice_date<'$from_date'

$account_filter

)x

";

$res_open=$conn->query($sql_open);

$opening_balance=0;

if($res_open && $row=$res_open->fetch_assoc()){
$opening_balance=(float)$row['opening_balance'];
}


/* ================= TRANSACTIONS ================= */

$sql="

SELECT

t.invoice_date,

a.account_name,

t.transaction_number,

CASE

WHEN t.master_data='purchase'
THEN CONCAT('Purchase - ',t.transaction_number)

WHEN t.master_data='sales'
THEN CONCAT('Sale - ',t.transaction_number)

WHEN t.master_data='payments'
AND t.payment_mode_type='credit'
THEN CONCAT('Receipt - ',t.transaction_number)

WHEN t.master_data='payments'
AND t.payment_mode_type='debit'
THEN CONCAT('Payment - ',t.transaction_number)

END description,


CASE

WHEN t.master_data='purchase'
THEN t.invoice_value

WHEN t.master_data='payments'
AND t.payment_mode_type='credit'
THEN t.paid_amount

ELSE 0

END credit,


CASE

WHEN t.master_data='sales'
AND t.payment_mode_type='credit'
THEN t.invoice_value

WHEN t.master_data='payments'
AND t.payment_mode_type='debit'
THEN t.paid_amount

ELSE 0

END debit


FROM transactions_list t

LEFT JOIN accounts a
ON a.id=t.customer_id

WHERE t.cancel_status=0
AND t.branch='$branch'
AND t.customer_id>0
AND t.invoice_date BETWEEN '$from_date' AND '$to_date'

$account_filter

ORDER BY t.invoice_date ASC,t.id ASC

";


$result=$conn->query($sql);

$arr=[];

$total_credit=0;
$total_debit=0;

if($result){

while($row=$result->fetch_assoc()){

$total_credit += (float)$row['credit'];
$total_debit += (float)$row['debit'];

$arr[]=[

"date"=>$row['invoice_date'],

"account"=>$row['account_name'],

"description"=>$row['description'],

"credit"=>(float)$row['credit'],

"debit"=>(float)$row['debit']

];

}

}


/* ================= FINAL OUTPUT ================= */

echo json_encode([

"opening_balance"=>$opening_balance,

"total_credit"=>$total_credit,

"total_debit"=>$total_debit,

"closing_balance"=>$opening_balance+$total_credit-$total_debit,

"transactions"=>$arr

]);

exit;

}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_disc_approvals'){
    $branch = $_GET['branch'];
    $sql = "SELECT * FROM disc_approvals WHERE branch='$branch' ORDER BY id DESC";
    $result = $conn->query($sql);
    $arr = [];
    while($row = $result->fetch_assoc()) $arr[] = $row;
    echo json_encode($arr);
    exit;
}
/* ================= GET DISC STATUS (for cashier polling) ================= */
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_disc_pin'){
    $id = $_GET['id'];
    $result = $conn->query("SELECT approval_status FROM disc_approvals WHERE id='$id'");
    if($result && $row = $result->fetch_assoc()){
        echo json_encode(["approval_status" => $row['approval_status']]);
    } else {
        echo json_encode(["approval_status" => "Pending"]);
    }
    exit;
}


/* ================= GST REPORT ================= */
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_gst_report'){

    $gst_type  = $_GET['gst_type'];
    $branch    = $_GET['branch'];
    $from_date = $_GET['from_date'];
    $to_date   = $_GET['to_date'];

    $arr = [];

    if($gst_type == 'sales_wise'){

        $sql = "
        SELECT
            invoice_date,
            invoice_time,
            customer_name,
            gstin_number,
            customer_mobile,
            table_name,
            invoice_taxable AS taxable,
            invoice_tax_amt AS tax,
            invoice_value AS total
        FROM transactions_list
        WHERE master_data='sales'
        AND cancel_status=0
        AND branch='$branch'
        AND invoice_date BETWEEN '$from_date' AND '$to_date'
        ORDER BY invoice_date ASC, invoice_time ASC
        ";
    }

    if($gst_type == 'item_wise'){

        $sql = "
			SELECT
				sd.invoice_date,
				sd.invoice_time,
				t.customer_name,
				t.customer_mobile,
				t.gstin_number,
				sd.table_name,
				sd.item_name,
				sd.item_price,
				sd.item_qty,
				sd.total_taxable_value AS taxable,
				sd.total_tax_value AS tax,
				sd.subtotal AS total
			FROM store_details sd
			LEFT JOIN transactions_list t
				ON t.transaction_number = sd.transaction_number
			WHERE sd.master_data='sales'
			AND sd.cancel_status=0
			AND sd.branch='$branch'
			AND sd.invoice_date BETWEEN '$from_date' AND '$to_date'
			ORDER BY sd.invoice_date ASC, sd.invoice_time ASC";
    }

    $result = $conn->query($sql);

    if($result && $result->num_rows > 0){
        while($row = $result->fetch_assoc()){
            $arr[] = $row;
        }
    }

    header('Content-Type: application/json');
    echo json_encode($arr);
    exit;
}


if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='insert_reprint_log'){

    $rawData = file_get_contents("php://input");
    $data = json_decode($rawData, true);

    foreach($data['items'] as $item){

        $sql = "INSERT INTO reprint_table
        (table_name, kot_id, item_name, quantity, tax, price, subtotal, reprint_user, remark, created_date, created_time)
        VALUES
        (
            '".$conn->real_escape_string($item['table_name'])."',
            '".$conn->real_escape_string($item['kot_id'])."',
            '".$conn->real_escape_string($item['item_name'])."',
            '".$conn->real_escape_string($item['quantity'])."',
            '".$conn->real_escape_string($item['tax'])."',
            '".$conn->real_escape_string($item['price'])."',
            '".$conn->real_escape_string($item['subtotal'])."',
            '".$conn->real_escape_string($data['reprint_user'])."',
            '".$conn->real_escape_string($data['remark'])."',
            CURDATE(),
            CURTIME()
        )";

        $conn->query($sql);
    }

    echo json_encode(["status"=>"success"]);
    exit;
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get_active_items'){
    $service_type_name = mysqli_real_escape_string($conn, $_GET['service_type_name']); 
    $branch = mysqli_real_escape_string($conn, $_GET['branch']); 
    
    $sql = "SELECT * FROM items WHERE service_type_name = '$service_type_name' AND branch='$branch' ORDER BY item_name asc";
    $result = $conn->query($sql);
    
    $data = []; // Initialize as empty array
    if ($result && $result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {    
            $data[] = $row; // Correctly append to array
        }
        echo json_encode($data); // Return simple array
    } else {
        echo json_encode([]); // Return empty array instead of "no data" string
    }
    exit;
}
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='service_types'){
// SQL query to fetch all service types
    $sql = "SELECT * FROM service_types ORDER BY id ASC";
    
    $result = $conn->query($sql);
    
    $arr = [];
    if ($result->num_rows > 0) {
        while($data = $result->fetch_assoc()) {    
            $arr[] = $data;
        }
    }
    
    echo json_encode($arr);
    exit;
}

// ================= DIRECT WIFI PRINT (ESC/POS) =================
if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='direct_print'){

    $kot_id       = isset($_GET['kot_id']) ? intval($_GET['kot_id']) : 0;
    $client_code  = isset($_GET['client_code']) ? $_GET['client_code'] : '';
    $printer_ip   = isset($_GET['printer_ip']) ? $_GET['printer_ip'] : '';
    $printer_port = isset($_GET['printer_port']) ? intval($_GET['printer_port']) : 9100; // 9100 = standard ESC/POS LAN port

    header('Content-Type: application/json');

    if ($kot_id <= 0 || $printer_ip == '') {
        echo json_encode(["status" => "error", "message" => "Missing kot_id or printer_ip"]);
        exit;
    }

    $sql = "SELECT * FROM kot WHERE id = $kot_id LIMIT 1";
    $result = $conn->query($sql);

    if (!$result || $result->num_rows == 0) {
        echo json_encode(["status" => "error", "message" => "KOT not found"]);
        exit;
    }

    $item = $result->fetch_assoc();

    // ---------- Build ESC/POS receipt ----------
    $ESC = "\x1B";
    $GS  = "\x1D";

    $data  = $ESC . "@";                 // initialize printer
    $data .= $ESC . "a" . "\x01";        // center align
    $data .= $GS  . "!" . "\x11";        // double width + double height
    $data .= "CANCELLED ITEM\n";
    $data .= $GS  . "!" . "\x00";        // back to normal size
    $data .= "Table: " . $item['table_name'] . "\n";
    $data .= $item['kot_date'] . " " . $item['kot_time'] . "\n";
    $data .= str_repeat("-", 32) . "\n";
    $data .= $ESC . "a" . "\x00";        // left align

    $data .= $item['item_qty'] . " x " . $item['item_name'] . "\n";
    if (!empty($item['remark_prod'])) {
        $data .= "Remark: " . $item['remark_prod'] . "\n";
    }

    $data .= str_repeat("-", 32) . "\n";
    $data .= "\n\n\n";
    $data .= $GS . "V" . "\x00";          // full paper cut

    // ---------- Send to printer over raw socket ----------
    $socket = @fsockopen($printer_ip, $printer_port, $errno, $errstr, 5);

    if (!$socket) {
        echo json_encode([
            "status"  => "error",
            "message" => "Could not connect to printer at $printer_ip:$printer_port - $errstr ($errno)"
        ]);
        exit;
    }

    fwrite($socket, $data);
    fclose($socket);

    echo json_encode(["status" => "success", "message" => "Sent to printer"]);
    exit;
}

?>    