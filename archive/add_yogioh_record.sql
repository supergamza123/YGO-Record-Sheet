CREATE DATABASE yugioh DEFAULT CHARACTER SET utf8mb4;
USE yugioh;

CREATE TABLE duel_record (
    duel_id 	INT AUTO_INCREMENT 	PRIMARY KEY,-- 듀얼 아이디(자동임)
    duel_date 	DATE 				NOT NULL,	-- 데이터 날짜
    duelist_id 	VARCHAR(20) 		NOT NULL,	-- 내 이름
    my_deck 	VARCHAR(30) 		NOT NULL,	-- 내 덱
	rival_deck 	VARCHAR(30) 		NOT NULL,	-- 상대 덱
    coin_toss 	ENUM('승','패') 		NOT NULL,	-- 코인토스
    my_turn 	Enum('선','후') 		NOT NULL,	-- 선/후공
    duel_result ENUM('승','무','패') 	NOT NULL,	-- 승//패
    excuse 		TEXT							-- 변명
);
desc duel_record;
drop table duel_record;

insert into duel_record(duel_date, duelist_id, my_deck, rival_deck, coin_toss, my_turn, duel_result, excuse)
values('', '', '', '', '', '', '', '');

select * from duel_record;
