<?php defined('SYSPATH') or die('No direct script access.');

class Model_People extends Model {
	/**
	* Get users 
	* 
	* @letter string get users that starts with that letter
	* @offset
	* @limit int how many users should we get
	* @user_id string, logged in user id
	* @return HTML string
	*/
	public function get_users($letter, $offset, $limit, $user_id){
		$html = "";

		$data = Database::instance()
			->select(array("*"))
			->from(
					"relations", 
					array(
						$user_id."_followers", 
						$user_id."_following", 
						$user_id."_friends"
					)
			)
			->execute();


		$users = array();

		if($data){
			foreach ($data as $key => $value) {
				$value = array_flip($value);
				$temp_data = Database::instance()->select(array("username", "first_name", "last_name", "profile_picture", 'page_link', "last_activity"))->from("users", $value)->execute();
				$users = array_merge($users, $temp_data);
			}

			foreach ($users as $key => $value){

				if( !(strtolower(substr($value["first_name"], 0, 1)) == strtolower($letter)) )
					unset($users[$key]);
			}

			//Generate users HTML
			$i = 1;
			foreach ($users as $key => $value) {

				//get action
				if(isset($data[$user_id."_following"][$key]))
					$action = "Following";

				if(isset($data[$user_id."_followers"][$key]))
					$action = "Follower";

				if(isset($data[$user_id."_friends"][$key]))
					$action = "Friends";

				$html .= '
					<td>
						<div class="people_list_pic_wrapper">
							<a class="my_page"  href="'.$value['page_link'].'">
								<img src="'.$value['profile_picture'].'" />
							</a>
						</div>

						<div class="people_list_user_info">
							<div class="people_list_username"><a class="my_page" href="'.$value['page_link'].'"> '.$value['first_name'].' '.$value['last_name'].'</a></div>
							<div class="people_list_status">'.$action.'</div>
						</div>
					</td>
				';
			}
		}

		return $html;
	}

	/**
	* Retrieve most 10 recent conversations or added users
	* From `relations` CF
	* 
	* @user_id string
	* @return array
	*/
	public function header($user_id){
		$data = Database::instance()->select(array("*"))->from("relations", $user_id."_recent")->limit(10)->execute();
		$header = array();

		if($data){
			krsort($data);
			
			$data = Database::instance()->select(array("profile_picture", "username", "page_link"))->from("users", $data)->execute();

			if($data){
 				$data = array_values($data);

				
				for ($i=0; $i <= 9; $i++) { 
					if(isset($data[$i]))
						$header[] = $data[$i];
					else
						$header[] = array(
							"page_link"			=> "",
							"profile_picture" 	=> "",
							"username"			=> ""
						);
				}
 			}
		}
		

		return $header;
	}

	/**
	* Generate online users
	*
	* @user_id string
	* @return array
	*/
	public function online($user_id){
		$html = "";
		$online_users = 0;

		$data = Database::instance()->select(array("*"))->from("relations", $user_id."_all-relations")->execute();
		
		if($data){
			$data = array_flip($data);
			$data = Database::instance()->select(array("last_activity", "profile_picture", "username", "page_link", "first_name", "last_name"))->from("users", $data)->execute();
		}

		if($data)
			foreach($data as $key => $value){

				if($value['username'] == "shinigami")
					continue;
				
				if( (time() - $value['last_activity']) > 25)
					continue;

				$html .= '
					<li>
						<div class="people_list_pic_wrapper">
							<a class="my_page" href="'.$value['page_link'].'">
								<img src="'.$value['profile_picture'].'" style="top: 0px;">
							</a>
						</div>

						<div class="people_list_user_info">
							<div class="people_list_username">
								<a class="my_page"  href="'.$value['page_link'].'">'.$value['first_name'].' '.$value['last_name'].'</a>
							</div>
							<div class="people_list_status">Following</div>
						</div>
					</li>';

				$online_users++;

			}

		return array(
			"html"		=> $html,
			"online" 	=> $online_users
		);
	}
}