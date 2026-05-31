<HTML>
|<BODY>
<TABLE>
<TH>Number</TH><TH>Last Name</TH><TH>First Name</TH>
<?php
// $conn = mysql_connect ("host", "user", "password", "Database") ;
Sconn = mysqli_connect ("localhost", "root", "", "saleco") ;
// Check connection
if (I§conn) | die("Connection failed: " • mysqli_connect_error ()) ;} echo "Connected successfully ‹br›";
// once conenction established prepare a query
§query = "Select * FROM tblcustomer";
// Run the query
Sresult = mysqli_query ($conn, Squery) ;
echo ("<br> Select returned
". mysqli_num_rows (Sresult)." rows. <br><br>") ;
// Print the result line by line
while (Srow = mysqli_fetch_array (Sresult, MYSQLI_NUM) ) {
echo "<TR><TD>$row[0] </TD><TD>$row[1]</TD><TD>$row[2]</TD></TR>" ;
}//End of while
//Close conenction to the database mysqli_close (Sconn) ;
?>
</ TABLE>
-  </BODY>
-  </HTML>
