<?php defined('SYSPATH') or die('No direct script access.');

class Model_Notifications extends Model{

	public function sidebar_notifications($user_data, $get = "all"){

		$noti_data 		= array("html" => "", "messages" => 0);
		$target_rows 	= array();
		$target_data 	= array();

		if($user_data){
			$data = Database::instance()
						->select(array("*"))
						->from("notifications", $user_data->uuid)
						->slice("", "", 100)
						->execute();

			if($data){
				//decode data, extract target row ids
				foreach ($data as $key => $value) {
					$data[$key] = json_decode($value, true);
					
					$target_rows[$data[$key]['id'][0]][] = $data[$key]['id'][1];
				}

				//get target data
				foreach ($target_rows as $section => $rows){
					foreach ($rows as $row){
						$target_data[$row] = Database::instance()->select(array("*"))->from($section, $row)->execute();
					}
				}
				
				$noti_data = $this->render_header_notifications($data, $target_data);
			}
		}
		
		if($get == "all")
			return $noti_data;
		else
			return $noti_data['html'];
	}


	public function render_header_notifications($notifications, $data){
		$html = "";
		$unread = 0;

		foreach ($notifications as $key => $value) {
			if($value['unread'])
				$unread++;
			switch ($value['section']) {
				case 'message':
					$html .= '
						<li id="'.$key.'" class="'.($value['unread'] ? "header_notifications_unread" : "").'"" >
							<div class="header_inbox_left displayInline">
								<a class="my_page" href="'.$value['link'].'">
									<img src="'.$data[$value['id'][1]]['profile_picture'].'" />
								</a>
							</div>

							<div class="header_notifications_right displayInline">
								<div class="header_notifications_title">
									<a href="'.$value['link'].'" class="my_page header_notifications_username textOverflow displayInline">
										'.$data[$value['id'][1]]['first_name'].' '.$data[$value['id'][1]]['last_name'].'
									</a>
									<time class="header_notifications_time livetimestamp" datetime="'.$value['date'].'" >'.Time::time_ago($value['date']).'</time>
								</div>
								<div class="header_notifications_message_wrapper">
									<div class="textOverflow header_notifications_message">'.$value['message'].'</div>
									<div class="header_notifications_section">messages</div>
								</div>
							</div>
						</li>
					';
				break;

				case 'notifications':
					$html .= '
						<li id="'.$key.'">
							<div class="header_inbox_left displayInline">
								<a href="'.$value['link'].'">
									<img src="'.$data[$value['id'][1]]['path_thumb'].'" />
								</a>
							</div>

							<div class="header_notifications_right displayInline">
								<div class="header_notifications_title">
									<a href="" class="header_notifications_username textOverflow displayInline">
										'.$value['full_name'].'
									</a>
									<time class="header_notifications_time livetimestamp" datetime="'.$value['date'].'" >'.Time::time_ago($value['date']).'</time>
								</div>
								<div class="header_notifications_message_wrapper">
									<div class="textOverflow header_notifications_message">'.$value['message'].'</div>
									<div class="header_notifications_section">notifications</div>
								</div>
							</div>
						</li>
					';
				break;
				
				default:

				break;
			}
		}

		return array( "html" => $html, "messages" => $unread);
	}
}