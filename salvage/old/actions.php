<?php defined('SYSPATH') or die('No direct script access.');

class Controller_Actions extends Controller{
	public $user = false;
	
	public function before(){
		parent::before();
		
		$auth = Auth::instance();
		
		if($auth->logged_in())
			$this->user = $auth->get_user();
			
	}

	/**
	* Header inbox
	* 
	* return void
	*/
	public function action_get_inbox(){
		//load notifications model
		$notifications = Model::factory("notifications");
		$post = $this->request->post();

		//get the right action
		switch ($post['action']) {
			case 'get_inbox':

				$notifications = $notifications->sidebar_notifications($this->user, "all");
				
				echo json_encode($notifications);	
			break;

			case 'update_inbox':
				$data = Database::instance()->select(array("*"))->from("notifications", $this->user->uuid)->execute();
				
				foreach ($data as $key => $value) {
					$value = json_decode($value, true);

					$value['unread'] = false;

					$data[$key] = json_encode($value);
				}

				Database::instance()->insert("notifications", $this->user->uuid)->values($data)->execute();
			break;
		}
	}
	
	public function action_captcha(){
		$captcha = Model::factory("captcha");
		$captcha->create("media/fonts/captcha/", 385, 80);
		$captcha->render();
		
		$this->response->headers("Content-Type", "image/jpeg");
	}
	
	function get_audio($file, $dir = 'media/sounds/captcha/') {
		$file = strtolower($file);
		$handle = fopen($dir . $file, "rb"); // Read as binary
		$size = filesize($dir . $file);

		$load = stream_get_line($handle, $size);
		
		fclose($handle);

		return array("mp3" => $load, "size" => $size);
	}

	public function action_read_captcha(){
		$this->auto_render = false;
		$captcha = Session::instance()->get("captcha");
		$order = array();
		
		for($i = 1; $i <= strlen($captcha); $i++){
			if($i == 1){
				$order[] = "intro";
				$order[] = $captcha{0};
			}elseif($i == strlen($captcha)){
				$order[] = "finally";
				$order[] = $captcha{strlen($captcha) - 1};
			}else{
				$order[] = "and";
				$order[] = $captcha{$i - 1};
			}
		}

		// Load the soundfiles into an array
		foreach($order as $key => $value) {
			// Is it a number or a CAPITAL letter?
			if (ctype_digit($value)) {
				$audio[] = $this->get_audio("number.mp3");		// to clarify it´s a coming number
			} elseif (ctype_upper($value)) {
				$audio[] = $this->get_audio("uppercase.mp3");	// to clarify a coming UPPERCASE letter
			} elseif (strlen($value) == 1 && ctype_lower($value)) {
				$audio[] = $this->get_audio("lowercase.mp3");	// to clarify a coming lowercase letter
			}

			$audio[] = $this->get_audio("$value.mp3");
		}
		
		$mp3 = "";
		$size = 0;
		// Parse the soundfiles and sum the filesize
		foreach ($audio as $key => $value) {
			$mp3 .= $audio[$key]['mp3'];
			$size += $audio[$key]['size'];
		}
		
		unset($order, $audio);
		
		$path = "media/sounds/captcha/temp/temp_".time().".mp3";
		file_put_contents($path, $mp3);
		
		echo json_encode(array("response" => $path));
		
	}
	
	/*
	* Get various data from the server
	* Listens to ajax calls
	*/
	public function action_get_data(){
		$post = $this->request->post();
		
		if(!isset($post['action'])) return false;
		
		switch($post['action']){
			//check if user is logged in
			case 'is_loggedin':
				echo json_encode(array("logged_in" => Auth::instance()->logged_in()));
			break;
			
			//get various data from server
			case 'get_data':
				$response = array(
					"server_time" 		=> date("Y-m-d H:i:s")
				);

				if(!$this->user){

				}else{
					Database::instance()->insert("users", $this->user->uuid)->values(array("last_activity" => time()))->execute();
				}
				
				//return json string
				echo json_encode($response);
			break;
			
			case 'get_notifications':
				//get last 6 notifications using Conversations module
				$messages = Model::factory("conversations", array('user' => $this->user));
				$messages = $messages->get_inbox(true);
				
				//return html in JSON
				echo json_encode(array(
					"html" => $messages['html']
				));
			break;
			
			default:
				//return false
				echo json_encode(array(
					"response"  => false,
					"error"		=> "Action has not been found for ". $post['action']
				));
			break;
		}
	}
	
	/*
	* Various actions
	*/
	public function action_do(){
		$post = $this->request->post();
		
		if(!isset($post['action'])) return false;
		
		//update fields that were sent by the client and set messages as readed
		switch($post['action']){
			case 'set_message_as_readed':
				$data = Database::instance()->select($post['items'])->from("notifications", $this->user->uuid)->execute();
				
				foreach($data as $key => $value){
					$data[$key] = str_replace('"unread":"true"', '"unread":"false"', $data[$key]);
				}
				
				Database::instance()->insert("notifications", $this->user->uuid)->values($data)->execute();
			break;
			
			case 'insert_message':
				//check if data is set
				if(!isset($post['receiver']) || !isset($post['message']) || strlen($post['message']) == 0) return;
				
				//load conversations module
				$messages = Model::factory("conversations", array('user' => $this->user, "receiver" => $post['receiver']));
				$messages->insert($post, true);
				
			break;
		}
	}
	
	/*
	* Perform search for header search box
	* Uses Search module for html rendering
	* @return html string in JSON format
	*/
	public function action_search(){
		$search = Model::factory("search");
		$post = $this->request->post();
		
		if(isset($post['action']) && isset($post['keyword'])){
			$response = $search->global_search($post['keyword']);
		}else{
			$response = $search->generate_html_from_json(false);
		}
		
		//return json string
		echo json_encode(array(
			"html"		=> $response
		));
	}
	
	/*
	* Get images list for gallery script
	* @return JSON string
	*/
	public function action_get_profile_pictures(){
		$post = $this->request->post();
		$images 	 = array(); // image width and name
		$total_width = 0;		// total width of all images
		$total_pages = 1;		// total amount of pages
		$pictures	 = array(	// array divided in two sections, first line and the second line
			0	=> array(),
			1	=> array(),
		); 
		
		//get path
		$path = $post['path'] == 'user_profile_pictures' ? "user_data/".$this->user->uuid."/profile_pictures/" : "";
		
		//get folders
		$folders = array_diff(scandir($path), array(".", ".."));
		rsort($folders);

		//scan each folder
		foreach($folders as $folder){
			//get images in that folder
			$images_data = array_diff(scandir($path.$folder), array(".", ".."));
	
			if(!isset($images_data[key($images_data)])) continue;

			//build direct path to the image
			$images[] = $path
						.$folder."/"
						.$images_data[3];
						
		}

		echo json_encode($images);
	}
	
	/**
	* This function handles every like made on the page
	* Every like/dislike is contained in `events_data` CF
	*
	* @return	void
	*/
	public function action_like(){
		//only allow ajax calls
		if(!$this->request->is_ajax()) 
			$this->request->redirect("error/404");

		//user needs to be logged in
		if(!$this->user)
			return;
		
		$post = $this->request->post();

		//check for the action because user can try to insert something else
		if($post['action'] == "dislikes"){
			$action = "dislikes";
			$opposite = "likes";
		}else{
			$action = "likes";
			$opposite = "dislikes";
		}

		$counters = array($action => 1);

		$check = 
			Database::instance()
				->select(array("likes_".$this->user->uuid, "dislikes_".$this->user->uuid))
				->from("events_data", $post['post_id'])
				->execute();

		//user have already performed this action
		if(isset($check[$action."_".$this->user->uuid]))
			return;

		//insert new like/dislike
		Database::instance()
			->insert("events_data", $post['post_id'])
			->values(array($action."_".$this->user->uuid => time() ))
			->execute();

		//delete old like/dislike
		if(isset($check[$opposite."_".$this->user->uuid])){
			Database::instance()
				->delete(array($opposite."_".$this->user->uuid))
				->from("events_data", $post['post_id'])
				->execute();

			$counters[$opposite] = -1;
		}

		//update counters
		Database::instance()
			->insert("counters", $post['post_id'])
			->values($counters)
			->execute();
	}

	/**
	* Favorite/unvaforite any kind of post
	*
	* @return	void
	*/
	public function action_favorite(){
		if(!$this->user)
			return;

		$post = $this->request->post();
		$counter = null;

		$check = Database::instance()->select(array("favorites_".$this->user->uuid))->from("events_data", $post['post_id'])->execute();

		if(!$check){
			Database::instance()
				->insert("events_data", $post['post_id'])
				->values(array("favorites_".$this->user->uuid => time()))
				->execute();

			$counter = array("favorites" => 1);
		}elseif($check){
			Database::instance()
				->delete(array("favorites_".$this->user->uuid))
				->from("events_data", $post['post_id'])
				->execute();

			$counter = array("favorites" => -1);
		}

		//update counters
		if($counter != null)
			Database::instance()->insert("counters", $post['post_id'])->values($counter)->execute();
	}

	public function action_download(){
		$path = base64_decode($this->request->param("id1"));
		$name = $this->request->param("id2");
		
		$this->response->send_file($path, $name.".mp3");
	}

	/**
	* Add or follow user
	*
	* POST Data:
	* @action (follow, unfollow)
	* @user_id
	* @return void
	*/
	public function action_add_friend(){
		$post = $this->request->post();
		$message = "OK";

		$user_data = Database::instance()->select(array("first_name", "followers"))->from("users", $post['user_id'])->execute();

		//user not found
		if(!$user_data){
			echo "User not found";
			return;
		}

		$check = Database::instance()->select(array($post['user_id']))->from("relations", $this->user->uuid."_following")->execute();

		if($post['action'] == "follow"){
			if($check){
				echo "You are already following this user";
				return;
			}

			//following
			Database::instance()->insert("relations", $this->user->uuid."_following")->values(array( $post['user_id'] => date("Y-m-d H-i-s") ))->execute();				
			
			//followers
			Database::instance()->insert("relations", $post['user_id']."_followers")->values(array( $this->user->uuid => date("Y-m-d H-i-s") ))->execute();

			//most recent activity with that user
			Database::instance()->insert("relations", $this->user->uuid."_recent")->values(array( date("Y-m-d H-i-s") => $post['user_id'] ))->execute();

			//all relations in a single row
			Database::instance()->insert("relations", $this->user->uuid."_all-relations")->values(array( $post['user_id'] => time() ))->execute();

			//update followers count
			Database::instance()->insert("users", $post['user_id'])->values(array( "followers" => $user_data['followers'] + 1 ))->execute();

		}

		if($post['action'] == "unfollow"){
			if(!$check){
				echo "You aren't following this user";
				return;
			}

			Database::instance()->delete($this->user->uuid."_following", array($post['user_id']))->from("relations")->execute();
			Database::instance()->delete($post['user_id']."_followers", array($this->user->uuid))->from("relations")->execute();
			Database::instance()->delete($post['user_id']."_all-relations", array($this->user->uuid))->from("relations")->execute();

			//update followers count
			Database::instance()->insert("users", $post['user_id'])->values(array( "followers" => $user_data['followers'] - 1 ))->execute();
		}

		echo "OK";
	}
}