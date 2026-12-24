<?php defined('SYSPATH') or die('No direct script access.');

class Controller_Upload extends Controller {
	
	public function action_upload(){
		$current_byte	= $_REQUEST['start_byte'];
		$html5_fsize	= $_REQUEST['file_size'];
		$error			= false;
		$file_type		= "temp";
		$last_chunk		= $_REQUEST['is_last'];
		$session 		= Session::instance();
		$full_path		= "temp/".$_REQUEST['file_id'];
		
		$flag			= ($current_byte==0) ? 0:FILE_APPEND;
		$receivedBytes	= file_get_contents('php://input');
		while(@file_put_contents($full_path.".temp", $receivedBytes, $flag) === false){
			usleep(50);
		}
		
		//check file type and rename
		if($last_chunk == "true"){
			$file_type = $this->get_file_type($full_path.".temp");
			
			if($file_type)
				rename($full_path.".temp", $full_path.".".$file_type);
			else
				$error = "File type is invalid";
		}
		
		echo json_encode(array(
			'name'	=> $full_path.".".$file_type, 
			'size'	=> $current_byte, 
			'status'=> 'uploaded', 
			'info'	=> 'File/chunk uploaded',
			'error' => $error
		));
			
	}
	
	function get_file_type($file_name) {
		$handle = @fopen($file_name, 'r');

		$types = array(
						'jpeg'	=> "\xFF\xD8\xFF", 
						'gif'	=> 'GIF', 
						'png' 	=> "\x89\x50\x4e\x47\x0d\x0a",
						'bmp' 	=> 'BM', 'psd' => '8BPS', 
						'swf' 	=> 'FWS',
						'mp3'	=> "\x49\x44\x33"
					);

		$bytes = fgets($handle, 8);
		$file_type = false;

		foreach ($types as $type => $header) {
			if (strpos($bytes, $header) === 0) {
				$file_type = $type;
				break;
			}
		}
		fclose($handle);
		
		return $file_type;
	}

}