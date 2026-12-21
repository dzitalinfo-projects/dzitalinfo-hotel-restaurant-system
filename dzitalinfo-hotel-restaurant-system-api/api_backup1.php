<?php 
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: X-Requested-With');
header('Access-Control-Allow-Headers: Content-Type, Content-Range, Content-Disposition, Content-Description');
require_once('db.php');
error_reporting(0);
$key=$_GET['key'];
$pswd=$_GET['pswd'];
$table=$_GET['table'];
$transac=$_GET['transac'];



if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='get'){
	$sql = "SELECT  * FROM ".$table."";
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	if ($result->num_rows > 0) {
		while($data = $result->fetch_assoc()) {	
		$arr[]=$data;
			}
		echo json_encode($arr);
	}	
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='insert_groups'){
 $sql = "INSERT INTO `groups`(`item_name`, `createddate`, `date`, `status`, `updatedby`, `icon_emoji`) VALUES ('".$_POST['item_name']."', '".$_POST['createddate']."', '".$_POST['date']."', '".$_POST['status']."', '".$_POST['updatedby']."', '".$_POST['icon_emoji']."')";
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	$data="Inserted...";	
	echo json_encode(["data"=>$data]);	
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='update_groups'){
 $sql = "UPDATE `groups` SET item_name='".$_POST['item_name']."',`createddate`='".$_POST['createddate']."',`date`='".$_POST['date']."',`status`='".$_POST['status']."',`updatedby`='".$_POST['updatedby']."',`icon_emoji`='".$_POST['icon_emoji']."' WHERE item_code='".$_POST['item_code']."'";
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	$data="Updated...";	
	echo json_encode(["data"=>$data]);	
}

if($key=='dzital_key' && $pswd=='Hibujji@123' && $transac=='delete_groups'){
 $sql = "delete from groups WHERE item_code='".$_GET['item_code']."'";
	$result = $conn->query($sql);
	header('Content-Type:application/json');
	$data="Deleted...";	
	echo json_encode(["data"=>$data]);	
}




?>