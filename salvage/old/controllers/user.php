<?php defined('SYSPATH') or die('No direct script access.');

class Controller_User extends Controller_Template {
	public $template = "main";
	public $user = false;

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
	* User profile settings
	*/
	public function action_settings(){
		$section = $this->request->param("section");
		$post 	 = $this->request->post();

		//various actions like saving settings, getting info
		if(isset($post['action']) && $post['action'] == "settings_actions"){
			switch ($post['saction']) {
				case 'search_interests':
					echo json_encode(array(
						"1"		=> '<div style="border:1px solid red; height:60px;">dsa</div>'
					));
				break;
				
				default:
					return false;
				break;
			}

			return;
		}
		
		switch($section){
			case 'notifications':
				$view = View::factory("pages/profile_settings/settings_notifications");
			break;
			
			case 'board':
				$view = View::factory("pages/profile_settings/settings_board");
			break;
			
			case 'pages':
				$view = View::factory("pages/profile_settings/settings_pages");
			break;
			
			case 'email':
				$view = View::factory("pages/profile_settings/settings_email");
			break;
			
			case 'privacy':
				$view = View::factory("pages/profile_settings/settings_privacy");
			break;
			
			default:
				$view = View::factory("pages/profile_settings/settings_overview");
			break;
		}

		$view->user = $this->user;

		parent::render($view);
	}

	/*
	* My page / user page
	* If page param is specified show `memes`, `tracks` etc...
	* Uses Board module for database interactions and HTML generation
	*/
	public function action_my_page(){
		//first get right user since this page is used for profiles viewing and "my-page"
		if($this->request->param('user') == "my-page"){
			//in case we are not logged in throw 403
			if(!$this->user)
				$this->request->redirect("error/403");
			
			$my_page = true;
			$page_link = $this->user->page_link;
		}else{	
			$my_page = false;
			$page_link = $this->request->param('user');
		}

		if($this->user && $this->user->page_link == $this->request->param('user'))
			$my_page = true;

		//search for this user
		$user_data = Database::instance()->select(array("*"))->from("users")->where("page_link", "=", $page_link)->execute();
		
		// !Important, this page acts as default route, so if user wasn't found
		// it means that user is requesting page doesn't exists since "my-page" route is the last one on the list
		// In this case redirect to 404
		if(!$user_data)
			$this->request->redirect("error/404");
		else
			$user = Auth::instance()->get_user_as_object($user_data);

		unset($user_data);
	
		$board 					= Model::factory("board", array("user" => $user) );
		$view 					= View::factory("pages/my_page");	
		$this->template->styles = array();
		$post 					= $this->request->post();
		$param_section 			= $this->request->param("section");
		$section 				= "all";
		$view->my_page 			= $my_page;
		
		//get action
		if($param_section != null)
			$section = $param_section;
		
		if($this->request->is_ajax() && $post['action'] != "requesting_page"){
			switch($post['action']){
				
				case "change_user_picture":
					$path = "user_data/".$this->user->uuid."/profile_pictures/".uniqid()."/";
					
					mkdir($path, 0777, true);
					chmod($path, 0777);
					
					//move original file from temp dir
					copy($post['path'], $path."_original.jpg");
					
					//create thumbnail
					$image = Image::factory($post['path'])->resize(165, 165)->save($path."_thumb.jpg", 100);
					
					//delete original file
					unlink($post['path']);
					
					echo json_encode(array(
						"image"		=> $path."_thumb.jpg"
					));
				break;
				
				case "update_user_picture":
					Database::instance()->insert("users", $this->user->uuid)->values(array("profile_picture" => $post['path']))->execute();
					
					//refresh user data
					Auth::instance()->refresh_user_data($this->user->username);
				break;

				case "get_images":
					$data = Database::instance()
						->select(array("*"))
						->from("user_data", $user->uuid."_memes")
						->execute();

					foreach ($data as $key => $value) {
						$value = explode("_", $value);

						$data[$key] = $value[0];
					}

					$data = Database::instance()->select(array("*"))->from("memes", $data)->execute();

					$images = array();
					foreach ($data as $key => $value) {
						$images[] = $value['path_thumb'];
					}

					echo json_encode($images);

				break;

				case "save_settings":

					Database::instance()
						->insert("users", $this->user->uuid)
						->values(array(
							"settings_header_show" 		=> $post["show_header"],
							"settings_header_switch" 	=> $post["header_switch"],
							"settings_header_top"	 	=> $post["top_show"],
							"settings_header_selected"  => json_encode($post["header_selected"])
						))
						->execute();

					//refresh user settings
					Auth::instance()->refresh_user_data($this->user->username);

					echo json_encode($board->header_pictures(Auth::instance()->get_user()));
				break;

				case "save_header_file":
					$ext = pathinfo($post['path'], PATHINFO_EXTENSION);
					$dir = "user_data/".$this->user->uuid."/header_pictures/";
					$file_name = $dir.Helper::uuid1().$ext;

					if(!is_dir($dir)){
						mkdir($dir, 0777, true);
						chmod($dir, 0777);
					}

					$img = Image::factory($post['path']);
					$img->resize(350);
					$img->save($file_name);

					Database::instance()->insert("user_data", $this->user->uuid."_header_pictures")->values(array(microtime(true) => $file_name))->execute();

					echo json_encode(array(
						"image" => $file_name
					));
				break;
				
				case 'write_on_board':
					echo $board->share($post['message'], $this->user);
				break;
			}
			
			return;
		}

		if($section == "all"){
			$view->board_html = $board->retrieve_board($user);
		
			//check if this user is friend/follower
			if($this->user){
				$relations = Database::instance()->select(array($user->uuid))->from("relations", array($this->user->uuid."_following", $this->user->uuid."_friends"))->execute();

				$view->following = isset($relations[$this->user->uuid."_following"][$user->uuid]) ? "myp_unfollow" : "myp_follow";
			}else{
				$view->following = "myp_unfollow";
			}
			
			$view->list = $board->user_posts($user, array("memes", "tracks"));
		}else{
			//get content html
			$html = $board->user_posts($user, array($section));
			
			$view->different_content = $html[$section]['html'];
			$view->different_content .= $html[$section]['pagination'];
		}

		$header_data = $board->header_pictures($user);
		
		$view->header_shapes   	= $header_data['header'];
		$view->header_top		= $header_data['top'];
		$view->settings_shapes	= $header_data['settings'];

		$view->user 		= $user;
		$view->user_info 	= $board->user_info_popup($user);
		$view->page 		= $section;

		//echo View::factory('profiler/stats');
		
		parent::render($view);
	}
	
	/*
	* Register page
	* Listens to ajax calls
	* Uses register module for HTML generating
	* Listens to various ajax request for data verification
	* UploadUploads user profile picture //TODO it should not use "uplod" module for just one file upload
	* Inserts new user to `users` CF
	*/
	public function action_register(){
		$post = $this->request->post();
		$register_module = Model::factory('register'); //register module

		//user is uploading file
		if(!empty($_GET)){
			//load model for file uploads
			$upload = Model::factory("upload");
			$upload->load_file();
			$response = $upload->handleUpload('uploads/temp/');
			
			//if upload was sucessfull
			if(in_array("success", $response)){
				//resize image
				$resized = $upload->alter_temp(array(165, 166));
			}
			echo json_encode(array_merge($response, $resized));
			
			return;
		}
		
		//handle various actions
		if(isset($post['action']) && $post['action'] != "requesting_page"){
			switch($post['action']){
				case 'check_unique_username':
					$check = Database::instance()->select(array("username"))->from("users")->where("username", "=", $post['username'])->execute();
					
					$response = array( "status" => !empty($check) );
				break;			
				
				case 'check_unique_pagelink':
					$check = Database::instance()->select(array("page_link"))->from("users")->where("page_link", "=", $post['page_name'])->execute();
					
					$response = array( "status" => !empty($check));
				break;
				
				case 'check_unique_email':
					$check = Database::instance()->select(array("email"))->from("users")->where("email", "=", $post['email'])->execute();
					
					$response = array( "status" => !empty($check));
				break;
				
				case 'get_new_pics':
					$response = array( "pictures" => $register_module->get_default_pics() );
				break;
				
				//create new user
				case 'register':
					//send form data
					$response = $register_module->validate($post['data']);
				break;
			}

			//return json object
			echo json_encode($response);
			return;
		}
		
		//simply load page
		$view = View::factory("pages/register");
		
		$view->pictures = $register_module->get_default_pics();

		parent::render($view);
		
	}
	/*
	* Login page
	* Redirects to "home" page
	*/
	public function action_login(){
		$post = $this->request->post();
		
		if(isset($post['username']) && isset($post['password'])){
			if(Auth::instance()->login($post['username'], $post['password'])){
				$response = true;
				$message = __("login_success");
			}else{
				$response = false;
				$message = __("login_error_wrong_data");
			}
			
			echo json_encode(array("status" => $response, "message" => $message));
			return;
			
		}
		
		$view = View::factory("pages/login");
				
		$this->template->scripts = array('media/javascript/pages/login.js');
		$this->template->styles = array('media/css/pages/login.css'=>'screen');

		parent::render($view);
	}
	
	/*
	* Logout user and redirect to home page
	*/
	public function action_logout(){
		Auth::instance()->logout();
		$this->request->redirect("home");
	}
	
}


