<?php defined('SYSPATH') or die('No direct script access.');

class Model_Conversations extends Model{
	public function insert($user_data, $receiver_username, $message, $chat = false){
		$user_id = $user_data->uuid;
		$message = str_replace("\n", "<br />", htmlspecialchars($message));
		//get user data
		$receiver = Database::instance()->select(array("username"))->from("users")->where("username", "=", $receiver_username)->execute();
		$receiver_id = key($receiver);
		
		//insert new message
		for ($i=1; $i <= 2; $i++) {
			$row = ($i == 1 ? $user_id."_".$receiver_id : $receiver_id."_".$user_id);

			Database::instance()
				->insert("user_messages", $row)
				->values(
					array(
						(string) microtime(true) => 
							json_encode(
									array(
										"receiver_id"	=> $receiver_id,
										"sender_id"		=> $user_id,
										"message"		=> $message,
										"attachment"	=> false,
										"date"			=> date("Y-m-d H:i:s")
									)
							)
					)
				)
				->execute();
		}

		//update sent row
		Database::instance()
			->insert("user_messages", $user_id."_sent")
			->values(array(
					$receiver_id => time()
				)
			)
			->execute();

		$index_data = Database::instance()->select(array($user_id))->from("user_messages", $receiver_id."_inbox_index")->execute();

		$data = array(
			"date" 		=> date("Y-m-d H:i:s"),
			"id" 		=> array("users", $receiver_id),
			"message"	=> $message,
			"section"	=> "message",
			"unread"	=> true,
			"link"		=> $receiver[$receiver_id]["page_link"],
			"full_name"	=> $receiver[$receiver_id]["first_name"]." ".$receiver[$receiver_id]["last_name"]
		);

		$column_id = (string) microtime(true);
		$updated_index = array(
			"id" => $column_id
		);

		//we have already sent him message
		if($index_data){
			$index_data = json_decode($index_data[$user_id], true);

			$data['messages'] = $index_data['messages'] + 1;
			$updated_index["messages"] = $index_data['messages'] + 1;

			//delete old notification
			Database::instance()->delete($receiver_id, array($index_data["id"]))->from("notifications")->execute();

			//delete old inbox
			Database::instance()->delete($receiver_id."_inbox", array($index_data["id"]))->from("user_messages")->execute();

		//this is a first message
		}else{
			$data['messages'] = 1;
			$updated_index["messages"] = 1;
		}

		//update index
		Database::instance()
			->insert("user_messages", $receiver_id."_inbox_index")
			->values(array($user_id => json_encode($updated_index)))
			->execute();

		//update inbox
		Database::instance()
			->insert("user_messages", $receiver_id."_inbox")
			->values(array( $column_id => json_encode($data) ) )
			->execute();

		$data['id'] = array("users", $user_id);
		$data['link'] = $user_data->page_link;

		//update notifications
		Database::instance()
			->insert("notifications", $receiver_id)
			->values(array( $column_id => json_encode($data) ) )
			->execute();

		if($chat){
			return $this->render_chat($receiver_id, $user_id, $chat, $limit = 100);
		}else{
			return true;
		}
	}

	/**
	* Get inbox
	* 
	* @user_id string 
	* @offset int page offset
	* @per_page int
	* @style string (v1 => messaging v2 => chat messaging)
	* @return array
	*/
	public function get_inbox($user_id, $offset = 1, $per_page = 10, $style = "v1"){
		Profiler::start('Conversations Module', __FUNCTION__);
		
		$html 		= "";
		$pagination = array("pages" => 1);
		$i 			= 1;
		$user_data  = array();
		$offset = ($offset > 1 ? $offset * $per_page : 0);


		//get all inbox messages
		$messages = Database::instance()->select(array("*"))->from("user_messages", $user_id."_inbox")->limit(99999)->execute();

		if($messages){
			$pagination['pages'] = count($messages) / $per_page;

			//split messages to old and new
			$new = array();
			$old = array();
			foreach ($messages as $key => $value) {
				$value = json_decode($value, true);
				$value["key"] = $key;

				if($value['unread'])
					$new[$key] = $value;
				else
					$old[] = $value;
			}


			//sort new messages by date
			uasort($new, function($a, $b) {
				return $a['date'] <= $b['date'];
			});


			//sort old messages by date
			if(count($new) > $per_page){
				uasort($old, function($a, $b) {
					return $a['date'] <= $b['date'];
				});

				$new = array_merge($new, $old);
			}

			//get only what we need
			$messages = array_slice($new, $offset, $per_page);

			//extract user keys so we could select user data
			$rows = array();
			foreach ($messages as $key => $value) {
				$rows[] = $value['key'];
			}


			$user_data = Database::instance()->select(array("first_name", "last_name", "page_link", "username"))->from("users", $rows)->execute();


			if($style == "v1")
				foreach($messages as $key => $values){
					$user = $user_data[$values['key']];

					$html .= '
						<a href="">
							<li class="active" >
								<div class="messaging_list_content">
									<div class="messaging_list_title">
										<a class="my_page" href="'.$user['page_link'].'">'.$user['first_name'].' '.$user['last_name'].'</a>
									</div>
									<div class="messaging_list_message">
										<a href="chat/'.$user['username'].'">'.$values['message'].'</a>
									</div>
								</div>
								<time class="messaging_list_time livetimestamp" datetime="'.$value['date'].'">'.Time::time_ago($value['date']).'</time>
							</li>
						</a>
					';
				}
			else
				foreach($messages as $key => $values){
					$user = $user_data[$values['key']];

					$html .= '
						<li id="'.$user['username'].'" class="'.($values['messages'] > 0 ? "active" : "").' ">
							<a href="" class="my_page chat_history_name_wrapper">
								<div class="chat_history_name displayInline">'.$user['first_name']. ' ' .$user['last_name'].'</div>
								<div class="chat_history_messages displayInline">'.($values['messages'] > 0 ? "(".$values['messages'].")" : "").'</div>
							</a>
							<div class="chat_history_message displayInline">'.$values['message'].'</div>
							<time class="chat_history_time livetimestamp displayInline" datetime="'.$value['date'].'">'.Time::time_ago($value['date']).'</time>
						</li>
					';
				}
		}

		return array(
				"html" 			=> $html,
				"pagination"	=> $pagination
			);
	}

	/**
	* Render chat
	*
	* @user_id
	*
	*/
	public function render_chat($receiver_id, $user_id, $offset = "", $limit = 10){
		$html = "";

		//get user data
		$user_data = Database::instance()->select(array("*"))->from("users", array($user_id, $receiver_id))->execute();

		if(count($user_data) == 2){
			//get messages
			$messages = Database::instance()
							->select(array("*"))
							->from("user_messages", $receiver_id."_".$user_id)
							->slice("", $offset, $limit, false)
							->execute();

			if($messages){

				if($offset != "")
					unset($messages[$offset]);

				$messages = array_reverse($messages);
				
				foreach ($messages as $key => $value) {
					$value 	= json_decode($value, true);
					$data 	= $user_data[$value['sender_id']];
					$class 	= ($value['receiver_id'] == $receiver_id ? "chat_sender" : "chat_receiver");

					$html .= '
						<li class="'.$class.'" id="'.$key.'">
							<div class="chat_comment_wrapper">
								<div class="chat_image_container displayInline">
									<a class="user_page my_page" href="'.$data['page_link'].'">
										<img src="'.$data['profile_picture'].'" />
									</a>
								</div>

								<div class="chat_data displayInline">
									<a class="my_page chat_username displayInline" href="'.$data['page_link'].'">'.$data['username'].'</a>
									<time class="chat_time livetimestamp displayInline" datetime="'.$value['date'].'">Just now</time>

									<div class="chat_message">';

									if(strlen($value['message']) > 200)
										$html 	.= substr($value['message'], 0, 200).
												'... <span class="chat_show_more">(Show more)</span>
												<div class="chat_hidden_text" data-action="opne">'.substr($value['message'], 200).'</div>';
									else
										$html .= $value['message'];
									
									$html .=
									'</div>

								</div>

								<div class="arrow"></div>
							</div>
						</li>
					';
				}
			}
		}

		return $html;
	}
}

