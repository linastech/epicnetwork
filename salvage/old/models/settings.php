<?php defined('SYSPATH') or die('No direct script access.');

class Model_Settings extends Model{
	/**
	* Generate setting select menus
	* @data object contains all user settings
	* @section string (board, noti)
	* @return HTML
	*/
	public function generate_board_settings($data, $section = "board", $selected = false){
return;
		$html = "";
		
		//for each setting
		foreach($data as $setting_section => $setting){
			//[0] => "settings", [1] => "section", [2] => "setting name"
			$setting_section = explode("_", $setting_section);
			
			//skip settings that we don't need
			if($setting_section[1] != $section)
				continue;
			
			$setting_section = implode("_", $setting_section);
		
			$html .='<div class="settings_tabs" id="'.$setting_section.'" style="display:'.($setting_section == $selected ? 'block':'none').';">';
			
			//foreach action setting
			foreach($setting as $title => $value){
				$html .= '
					<label>'.str_replace("_", " ", $title).'</label>
					<select title="'.$title.'">
						<option value="'.$value.'" selected="1">'.ucfirst($value).'</option>
						<option value="show">Show</option>
						<option value="friends" >Friends</option>
						<option value="followers" >Followers</option>
						<option value="none" >None</option>
					</select>
				';
			}
			$html .= '</div>';
		}
		return $html;
	}
}