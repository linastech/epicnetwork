<?php defined('SYSPATH') or die('No direct script access.');

class Controller_Settings extends Controller_Template {
	public $template = "main";
	private $user = false;

	//do some actions before any of the controllers has been called
    public function before(){
		parent::before();
		
		$auth = Auth::instance();
		
		if($auth->logged_in())
			$this->user = $auth->get_user();
			
		if($this->request->is_ajax())
			$this->auto_render = false;
	}
	
	/*
	* Board settings
	* Settings are stored in users CF in columns: `settings_category-name_setting-name`
	* All of the settings are loaded to the session when the user logins in settings array
	* Uses Settings module to generate settings form and update database
	*/
	public function action_board_settings(){
		$settings = Model::factory("settings");
		$post = $this->request->post();

		//update settings
		if(isset($post['action']) && $post['action'] == "update_settings"){
			//filter, make sure user isn't sending wrong fields
			foreach($post['data'] as $key => $value){
				$key_parts = explode("_", $key);
				
				//all settings begins with "settings_"
				//otherwise user sending wrong data
				if($key_parts[0] != "settings"){
					unset($post['data'][$key]);
					continue;
				}
				
				$post['data'][$key] = json_encode($value);
			}
			
			//insert data
			Database::instance()->insert("users", $this->user->uuid)->values($post['data'])->execute();
			
			//refresh userdata
			Auth::instance()->refresh_user_data($this->user->username);
			return false;
		}

		$view = View::factory("pages/board_settings");
		
		$view->settings = "";//$settings->generate_board_settings($this->user->user_settings);
		
		$this->template->scripts = array('media/javascript/pages/board_settings.js');
		$this->template->styles = array('media/css/pages/various_settings.css'=>'screen');

		parent::render($view);
	}
	
	/*
	* Home notification settings
	* Settings are stored in users CF in columns: `settings_category-name_setting-name`
	* All of the settings are loaded to the session when the user logins in settings array
	* Uses Settings module to generate settings form and update database
	*/
	public function action_home_notification_settingss(){
		if(!$this->request->is_ajax())
			return;
			
		$settings = Model::factory("settings");
		$post = $this->request->post();

		//update settings
		if(isset($post['action']) && $post['action'] == "update_settings"){
			//filter, make sure user isn't sending wrong fields
			foreach($post['data'] as $key => $value){
				$key_parts = explode("_", $key);
				
				//all settings begins with "settings_"
				//otherwise user is sending wrong data
				if($key_parts[0] != "settings"){
					unset($post['data'][$key]);
					continue;
				}
				
				$post['data'][$key] = json_encode($value);
			}
			
			var_dump($post['data']);
			
			return;
			
			//insert data
			Database::instance()->insert("users", $this->user->uuid)->values($post['data'])->execute();
			
			//refresh userdata
			Auth::instance()->refresh_user_data($this->user->username);
			return false;
		}
	}

}