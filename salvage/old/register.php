<?php defined('SYSPATH') or die('No direct access allowed.');
 
class Model_Register extends Model {
	
	/*
	* Validate user data
	* Uses Validation class
	* @data array from $_POST['data']
	* @return array
	*/
	public function validate($data){
		$captcha = Session::instance();
		
		//remove empty spaces since it's confusing and doesn't matter much if they are there or not
		$data['captcha'] = str_replace(" ", "", $data['captcha']);
		
		$validate = Validation::factory($data)
						//first name
						->rule("first_name", "not_empty")
						->rule("first_name", "not_equals", array(":value", "First")) 
						->rule("first_name", "max_length", array(":value", 25))
							
						// last name
						->rule("last_name", "not_empty")
						->rule("last_name", "not_equals", array(":value", "Last"))
						->rule("last_name", "max_length", array(":value", 25))
						
						//username
						->rule("nickname", "not_equals", array(":value", "Example: Epic Network"))
						->rule("nickname", "not_empty")
						->rule("nickname", "unique", array(":value", "users", "username"))
						->rule("nickname", "max_length", array(":value", 30))
						
						//page link
						->rule("page_link", "not_empty")
						->rule("page_link", "unique", array(":value", "users", "page_link"))
						->rule("page_link", "max_length", array(":value", 40))
						
						//email
						->rule("email", "not_equals", array(":value", "Example: epicnetwork@epicnetwork.com"))
						->rule("email", "not_empty")
						->rule("email", "unique", array(":value", "users", "email"))
						->rule("email", "max_length", array(":value", 50))						
						->rule("email", "email")						
						
						//password
						->rule("password", "not_equals", array(":value", "Choose a password"))
						->rule("password", "not_empty")
						->rule("password", "max_length", array(":value", 50))
						->rule("password", "equals", array(":value", $data['password_repeat']))						
						
						//password repeat
						->rule("password_repeat", "not_equals", array(":value", "Re-type password"))
						->rule("password_repeat", "not_empty")
						->rule("password_repeat", "max_length", array(":value", 50))
						->rule("password_repeat", "equals", array(":value", $data['password']))
						
						//captcha
						->rule("captcha", "not_empty")
						->rule("captcha", "equals", array(":value", $captcha->get("captcha") )); 

		//if we have no errors prepare data for insertion
		if($validate->check()){
			//insert new user
			$this->add_user($data);
			
			return array(
				"status" => true,
				"errors" => false
			);	
		//something went wrong get errors
		}else{
			//refresh captcha
			$captcha = Model::factory("captcha");
			$captcha->set_captcha();
			
			//get errors
			$errors = $validate->errors("errors/register_errors");
			
			//return error messages
			return array(
				"status" => false,
				"errors" => $errors
			);
		}

	}
	
	/*
	* Insert new user into `users` CF
	* @return void
	*/
	public function add_user($data){

		//hash password
		$password = Auth::instance()->hash($data['password']);
		$page_link = str_replace(" ", "_", $data['page_link']);
		$profile_image = uniqid(true);
		//unique user id
		$user_id = Db::uuid(true);
		$user_path = "user_data/". $user_id."/profile_pictures/".date("Y-m-d-H-i-s")."/";
		
		//create user directory
		mkdir($user_path, 0777, true);
		chmod($user_path, 0777);
		chmod("user_data/". $user_id."/profile_pictures/", 0777);
				
		//move uploaded picture
		if($data['picture'] != "none" && file_exists($data['picture'])){
			//move original file
			copy($data['picture'], $user_path.$profile_image."_original.jpg");
			
			//create thumb for that file
			$img = Image::factory($data['picture']);
			$img->resize(220);
			$img->save($user_path.$profile_image."_thumb.jpg");
		}
		
		$user_data = array(
			//user data
			"first_name" 			=> $data['first_name'],
			"last_name" 			=> $data['last_name'],
			"username" 				=> $data['nickname'],
			"email" 				=> $data['email'],
			"password"				=> $password,
			"birth_day"				=> $data['date_day']."-".$data['date_month']."-".$data['date_year'],
			"profile_picture"		=> $user_path.$profile_image."_thumb.jpg",
			"country"				=> $data['country'],
			"get_updates"			=> $data['get_updates'],
			"page_link"				=> $page_link,
			"user_status"			=> 0,
			"description"			=> " ",
			"followers"				=> 0,
			"friends"				=> 0,
			"last_activity"			=> time(),
			"mobile_phone"			=> "+44000000",
			"gender"				=> 0,
			"relationship"			=> "single",
			"views"					=> 0,
			"plays"					=> 0,
			"settings_header_show" 		=> "memes",
			"settings_header_switch" 	=> "random",
			"settings_header_selected"  => "tracks",
			"settings_header_top"  		=> "memes",
			
			//board settings
			//tracks
			"settings_board_tracks"	=> '{
				"likes":			[ "show", ["Likes"] ],
				"comments":			[ "show", ["Comments"] ],
				"favourites":		[ "show", ["Favourites"] ],
				"downloads":		[ "show", ["Downloads"] ],
				"mix-adds":			[ "show", ["Added to a mix"] ],
				"shares":			[ "show", ["Shared"] ],
				"uploads":			[ "show", ["Uploaded"] ]
			}',
			//memes
			"settings_board_memes"	=> '{
				"likes":			[ "show", ["Likes"] ],
				"comments":			[ "show", ["Comments"] ],
				"favourites":		[ "show", ["Favourites"] ],
				"shares":			[ "show", ["Shared"] ],
				"uploads":			[ "show", ["Uploaded"] ]
			}',
			//mixes
			"settings_board_mixes"	=> '{
				"added":			[ "show", ["Added"] ],
				"created":			[ "show", ["Created"] ],
				"shares":			[ "show", ["Shared"] ]
			}',
			//blogs
			"settings_board_blogs"	=> '{
				"posts":			[ "show", ["Created a post"] ],
				"comments":			[ "show", ["Commented on"] ],
				"replies":			[ "show", ["Replied"] ],
				"likes":			[ "show", ["Likes"] ]
			}',
			//threads
			"settings_board_threads"=> '{
				"created":			[ "show", ["Created a thread"] ],
				"replies":			[ "show", ["Replied"] ],
				"likes":			[ "show", ["Liked"] ],
				"shares":			[ "show", ["Shared"] ]
			}',
			
			//notification settings, they are very similar to to the board settings
			//you
			"settings_noti_you"	=> '{
				"messages":			[ "show", ["Messages"] ],
				"friend-requests":	[ "show", ["Friend Requests"] ],
				"likes":			[ "show", ["Likes"] ],
				"favourites":		[ "show", ["Favourites"] ],
				"Comments":			[ "show", ["Comments"] ],
				"downloads":		[ "show", ["Downloads"] ],
				"added-to-playlist":[ "show", ["Added to playlist"] ],
				"added-to-gallery": [ "show", ["Added to gallery"] ],
				"shared":			[ "show", ["Shared"] ]
			}',
			
			//memes
			"settings_noti_memes"	=> '{
				"likes":			[ "show", ["Likes"] ],
				"comments":			[ "show", ["Comments"] ],
				"favourites":		[ "show", ["Favourites"] ],
				"downloads":		[ "show", ["Downloads"] ],
				"added_to_gallery":	[ "show", ["Added to gallery"] ],
				"shared":			[ "show", ["Shared"] ],
				"uploaded":			[ "show", ["Uploaded"] ]
			}',
			
			//tracks
			"settings_noti_tracks"	=> '{
				"likes":			[ "show", ["Likes"] ],
				"comments":			[ "show", ["Comments"] ],
				"favourites":		[ "show", ["Favourites"] ],
				"downloads":		[ "show", ["Downloads"] ],
				"added_to_gallery":	[ "show", ["Added to gallery"] ],
				"shared":			[ "show", ["Shared"] ],
				"uploaded":			[ "show", ["Uploaded"] ]
			}',
			
			//mixes
			"settings_noti_mixes"	=> '{
				"likes":			[ "show", ["Likes"] ],
				"favourites":		[ "show", ["Favourites"] ],
				"added":			[ "show", ["Added"] ],
				"created":			[ "show", ["Created"] ],
				"shared":			[ "show", ["Shared"] ]
			}',
			
			//galleries
			"settings_noti_gallery"	=> '{
				"likes":			[ "show", ["Likes"] ],
				"favourites":		[ "show", ["Favourites"] ],
				"added":			[ "show", ["Added"] ],
				"created":			[ "show", ["Created"] ],
				"shared":			[ "show", ["Shared"] ]
			}',
			
			//blogs
			"settings_noti_blogs"	=> '{
				"created_a_post":	[ "show", ["Created a post"] ],
				"commented_on":		[ "show", ["Commented on"] ],
				"replied":			[ "show", ["Replied"] ],
				"liked":			[ "show", ["Liked"] ]
			}',
			
			//threads
			"settings_board_threads"=> '{
				"created_a_thread":	[ "show", ["Created a thread"] ],
				"replied_to":		[ "show", ["Replied to"] ],
				"commented":		[ "show", ["Commented"] ],
				"liked":			[ "show", ["Liked"] ]
			}'
		);

		//insert user data
		Database::instance()
					->insert("users", $user_id)
					->values($user_data)
					->execute();

		//load email html
		$message = View::factory("misc/email_activate");
		$message->adress = URL::base(true)."account-activation/".$user_id;
		
		$to =  $data['email'];
		$from = "epicnetwrok@email.com";
		$subject = "Epic Network";

		Email::connect($config = NULL);

		Email::send($to, $from, $subject, $message->render(), true);
	}
	
	/*
	* Get default pictures for user profile
	* @return HTML string
	*/
	public function get_default_pics(){
		$pictures = "";
		//generate 8 random avatars
		//get all pictures
		$path = "media/images/register/default_pictures/";
		$scanned_pictures = array_diff(scandir($path), array(".", ".."));
		sort($scanned_pictures);

		//already selected files
		$selected_files = array();
		$i = 1;
		
		while($i <  9){
			
			$name = $scanned_pictures[rand(0, count($scanned_pictures) - 1)];
			
			//make sure we won't show same picture twice
			if(in_array($name, $selected_files)	&& count($selected_files) < count($scanned_pictures))
				continue;
			
			$selected_files[] = $name;
			$pictures .= '<img src="'.$path.$name.'/thumb.jpg" alt="picture"/>';
			$i ++;
		}
		
		return $pictures;
	}
}