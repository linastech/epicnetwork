<?php defined('SYSPATH') or die('No direct script access.');

class Controller_Track extends Controller {
	
	/**
	* Fetch track data
	*
	* @return void
	*/
	public function action_get_track(){
		if(!$this->request->is_ajax())
			$this->request->redirect("pages/404");

		$post 		= $this->request->post();
		$response 	= array("response" => false);

		if(isset($post['track_id'])){
			$data = Database::instance()->select(array("*"))->from("tracks", $post['track_id'])->execute();

			if($data){
				$response = array(
					"wave"			=> $data['wave_path'],
					"track_path"	=> $data['track_path'],
					"picture_thumb" => $data['path_thumb'],
					"response"		=> true,
				);
			}
		}
			
		echo json_encode($response);
	}

	public function action_index(){}
}