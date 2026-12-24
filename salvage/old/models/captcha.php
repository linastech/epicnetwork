<?php defined('SYSPATH') or die('No direct script access.');

class Model_Captcha extends Model {
	public $captcha;
	public $fonts = array();
	
	public function create($fonts, $width = 200, $height = 100){
		//load fonts
		$this->load_fonts($fonts);
		//render captcha
		$this->create_captcha($width, $height, $fonts);
		
		
		
	}
	
	public function load_fonts($fonts){
		if(!is_dir($fonts))
			return false;
			
		foreach(array_diff(scandir($fonts), array(".", "..")) as $item){
			if(is_file($fonts."/".$item))
				$this->fonts[] = $item; 
		}
	}
	
	public function create_captcha($width, $height, $font_path){
		//create container
		$captcha = imagecreate($width, $height);
		imagecolorallocate($captcha, 243, 243, 243);
		
		$x = rand(5, 10);
		$data = $this->set_captcha();
		
		//add text
		for($i=0; $i < strlen($data[1]); $i++) {
			if($i == ($data[0] / 2))
				$x += ($width - ($x *2)) - 20;
			
			$size = 30;
			$y = ($size / 2) + ($height / 2);
			
			$font = $font_path . $this->fonts[rand(0, count($this->fonts) - 1)];
			
			// Randomize a color for each char!
			$color = imagecolorallocate($captcha, 44, 44, 44);
			// Add the chars
			imagettftext($captcha, $size, mt_rand(-20, 20), $x, $y, $color, $font, $data[1]{$i});
			
			$x += $size;

		}
		
		$this->captcha = $captcha;
	}
	
	public function render(){
		imagejpeg($this->captcha);
		imagedestroy($this->captcha);
	}
	
	public function set_captcha(){
		$letters = rand(6, 9);
		
		$txt = substr(str_shuffle("0123456789acdefghijkmopqrstuvwxyACDEFGHJKLMOPQRSTUVWXY"), 0, $letters);
		
		Session::instance()->set("captcha", $txt);
		
		return array($letters, $txt);
	}
}

