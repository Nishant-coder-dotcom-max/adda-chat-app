package com.adda.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CallSignal {
    private String type; // offer, answer, ice-candidate, reject, end, busy
    private String callType; // audio, video
    private Long fromUserId;
    private String fromUserName;
    private Long toUserId;
    private String sdp;
    private String candidate;
    private String sdpMid;
    private Integer sdpMLineIndex;
}
