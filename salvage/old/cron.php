<?php defined('SYSPATH') or die('No direct script access.');
/*
* Later it should not possible to access this script from the browser
* Unless it might be a good idea to access it from control panel
* In case admin wants to update someting manually	
*/

class Controller_Cron extends Controller {
	/**
	* Generate top 100 lists
	* Each list is stored in wide row in following row structure
	* section_date where section can be tracks, memes etc...
	* and date consists of two parts for example month-2012-1, week-2012-1, day-2012-01-01
	* So we have each month or week top 100 and then we actually have each single day top 100
	* Just for the day we need to specify full date 
	*/
	public function action_top(){
		$section	= $this->request->param("section");
		$time		= $this->request->param("time");
		$positions	= $this->request->param("positions");
		$data		= array();
		$rows		= array();

		switch ($time) {
			case 'week':
				$date = strtotime('this week last monday');
			break;
		}

		$i = 0;
		while(true){
			$time = date("Y-m-d", strtotime("-".$i." day"));

			if($date > strtotime($time))
				break;

			$get = Database::instance()->select(array("privacy"))->from($section)->where("day", "=", $time)->execute();

			if($get)
				$data = array_merge_recursive($data, $get);

			$i++;
		}


		//exclude posts with privacy settings
		foreach($data as $key => $values){
			if($values['privacy'] == "public")
				$rows[] = $key;
		}

		//get views
		$data = Database::instance()->select(array("views"))->from("counters", $rows)->execute();

		uasort($data, function($a, $b) {
			return $a['views'] < $b['views'];
		});

		$rows = array_slice($data, 0, $positions, true);
		$data = array();

		foreach ($rows as $key => $value)
			$data[] = $key;

		Database::instance()
			->delete(array("*"))
			->from("top", $section."_".$positions)
			->execute();

		Database::instance()
			->insert("top", $section."_".$positions)
			->values($data)
			->execute();
	}
	
	/**
	* Parse string to date, for example week => yyyy-mm-dd
	* For example if we want to parse a week and today is 2000-01-05 (friday)
	* We would get this array of dates: 
	* [0] => 2000-01-05, [1] => 2000-01-04, [2] => 2000-01-03, [3] => 2000-01-02, [4] => 2000-01-01
	* So basically it gets dates in descending order from current day to the last day of this current week
	* This is needed because every post for example tracks are stored in wide rows where each row represents single day
	* So we get for example last 5 days posts
	*
	* @date string
	* @return array
	*/
	public function parse_time($date){
		$dates = array();
		

			
			
			for($i = 0; $i <= $days - 1; $i++)
				$dates[] = date("Y-m-d", strtotime("-".$i." day"));

		return $dates;
	}
}