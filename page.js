$(document).ready(function () {
    //console.log('');
    //console.log('Start Script Output:');

    /* Get HTML Elements */
    var pictureUL = jQuery('.i2c .imgSelector .imageList li');
    //Index html elements into imgDict
    var imgDict = [];
    pictureUL.each(function( index, val ) {
        var indexStr = val.id.split("png")[0];
        var classes = val.className;
        var imgStr = val.innerHTML;
        var newStr = "<li id='"+indexStr+"' class='" + classes + "'>" + imgStr + "</li";
        var imgDictIndex = {
            key:indexStr,
            val:newStr
        };
        imgDict[index] = imgDictIndex;
    });

    //Get width of image (for auto-resizing multiple)
    var tImg = jQuery('.i2c #1png img');
    var widthDivisor = 32/tImg.width();
    var initialTextWidth = jQuery('.i2c .graphLabelTitle').width();
    var timingDiagramGraphWidth = 8000;
    

    //Get Element of body to resize when adding/removing images
    var graphBody = jQuery('.i2c .timingDiagramGraphSliderBox');

    //Get various graph boxes
    var i2cFunctUL = jQuery('.i2c .timingDiagramGraphSlider #I2CGraph #I2COperation ul');
    var SDAGraphUL = jQuery('.i2c .timingDiagramGraphSlider #SDAGraph #SDAChannel ul');
    var SCLGraphUL = jQuery('.i2c .timingDiagramGraphSlider #SCLGraph #SCLChannel ul');

    var i2cFunctLI = jQuery('.i2c .timingDiagramGraphSlider #I2CGraph #I2COperation li');
    var SDAGraphLI = jQuery('.i2c .timingDiagramGraphSlider #SDAGraph #SDAChannel li');
    var SCLGraphLI = jQuery('.i2c .timingDiagramGraphSlider #SCLGraph #SCLChannel li');

    var SDAGraphTitleEl = jQuery('.i2c .timingDiagramGraphSlider #SDAGraph .graphLabelTitle');
    var SCLGraphTitleEl = jQuery('.i2c .timingDiagramGraphSlider #SCLGraph .graphLabelTitle');

    //Get various user input form elements:
    var dummyCheckBoxEl = jQuery('.i2c .inputForum #insertDummyCheckBox');
    var dummyCheckBoxVal = dummyCheckBoxEl.is(':checked');

    var i2cOptionElements = {
        sdaNum:         jQuery('.i2c .inputForum #i2cSDADioNumInputBox'),
        sclNum:         jQuery('.i2c .inputForum #i2cSCLDioNumInputBox'),
        speed:          jQuery('.i2c .inputForum #i2cSpeedInputBox'),
        reset:          jQuery('.i2c .inputForum #i2cOptionsEnableResetOnStartCheckBox'),
        noStop:         jQuery('.i2c .inputForum #i2cOptionsEnableNoStopOnRestartCheckBox'),
        clkStretch:     jQuery('.i2c .inputForum #i2cOptionsEnableClockStretchingCheckBox'),
        i2cOptions:     jQuery('.i2c .inputForum #i2cOptionsValueBox'),
        slaveAddress:   jQuery('.i2c .inputForum #i2cSlaveAddress'),
        numTx:          jQuery('.i2c .inputForum #i2cNumBytesTX'),
        numRx:          jQuery('.i2c .inputForum #i2cNumBytesRX'),
        writeCell:      jQuery('.i2c .inputForum #i2cWriteDataCell'),
        readCell:       jQuery('.i2c .inputForum #i2cReadDataCell'),
        writeValues:    jQuery('.i2c .inputForum #i2cWriteDataCell input'),
        readValues:     jQuery('.i2c .inputForum #i2cReadDataCell input')
    };
    var i2cOptionValues = {
        sdaNum: i2cOptionElements.sdaNum.val(),
        sclNum: i2cOptionElements.sclNum.val(),
        speed: i2cOptionElements.speed.val(),
        reset: i2cOptionElements.reset.is(':checked'),
        noStop: i2cOptionElements.noStop.is(':checked'),
        clkStretch: i2cOptionElements.clkStretch.is(':checked'),
        i2cOptions: i2cOptionElements.i2cOptions.val(),
        slaveAddress: i2cOptionElements.slaveAddress.val(),
        numTx: -1,
        numRx: -1,
        writeData: []
    };


    /* Define other variables */
    //Define initial high level function array
    var highLevelI2cArray = [
        {transType:'init'},
        //{transType:'reset'},
        {transType:'start'},
        {transType:'Address',val:0xAA,direction:'W'},
        //{transType:'clockStretch'},
        {transType:'ack'},
        //{transType:'idle'},
        //{transType:'noStop'},
        {transType:'start'},
        {transType:'Address',val:0x55,direction:'R'},
        {transType:'ack'},
        {transType:'WByte',val:0xAA},
        {transType:'ack'},
        {transType:'WByte',val:0xAA},
        {transType:'ack'},
        {transType:'WByte',val:0xAA},
        {transType:'ack'},
        {transType:'WByte',val:0x55},
        {transType:'nack'},
        {transType:'stop'},
    ];

    //Defiine various mid-level graph's.  "highLevelI2cArray" gets converted to this type
    //var i2cRawInterpretedDataArray = ['init','start','1','0','1','0','1','0','1','0']
    //var i2cRawInterpretedDataArray = ['init','start','0','1','0','1','0','1','0','1']
    var i2cRawInterpretedDataArray = ['init','start','1','0','0','0','0','0','0','0','0','1'];
    //var i2cRawInterpretedDataArray = ['init','start','0','1','1','1','1','1','1','1','1','0','R','W']

    //Define the actual image-text array's for each graph.  "i2cRawInterpretedDataArray" gets converted into each array.
    var i2cOptArray = ['1','1-0','0','0-1','1'];
    var sdaGraphArray = ['1','1-0','0','0-1','1'];
    var sclGraphArray = ['1','1-0','0','0-1','1'];

    //Define a decision tree that converts 'trans' elements into pictureStrings that get added to the individual graph array's.
    var decisionTree = [
        
        {   prevE:'0',      nextE:'0',      insertE:'startL'    },
        {   prevE:'0',      nextE:'L',      insertE:'startL'    },
        {   prevE:'0',      nextE:'1',      insertE:'0-1'       },
        {   prevE:'0',      nextE:'H',      insertE:'L-H'       },
        {   prevE:'0',      nextE:'startL', insertE:'startL'    },
        {   prevE:'0',      nextE:'shortL', insertE:'startL'    },
        {   prevE:'0',      nextE:'startH', insertE:'L-H'       },
        {   prevE:'0',      nextE:'shortH', insertE:'L-H'       },

        {   prevE:'1',      nextE:'0',      insertE:'1-0'       },
        {   prevE:'1',      nextE:'L',      insertE:'H-L'       },
        {   prevE:'1',      nextE:'1',      insertE:'startH'    },
        {   prevE:'1',      nextE:'H',      insertE:'startH'    },
        {   prevE:'1',      nextE:'startL', insertE:'H-L'       },
        {   prevE:'1',      nextE:'shortL', insertE:'H-L'       },
        {   prevE:'1',      nextE:'startH', insertE:'startH'    },
        {   prevE:'1',      nextE:'shortH', insertE:'startH'    },

        {   prevE:'L',      nextE:'0',      insertE:'startL'    },
        {   prevE:'L',      nextE:'L',      insertE:'startL'    },
        {   prevE:'L',      nextE:'1',      insertE:'0-1'       },
        {   prevE:'L',      nextE:'H',      insertE:'L-H'       },
        {   prevE:'L',      nextE:'startL', insertE:'startL'    },
        {   prevE:'L',      nextE:'shortL', insertE:'startL'    },
        {   prevE:'L',      nextE:'startH', insertE:'L-H'       },
        {   prevE:'L',      nextE:'shortH', insertE:'L-H'       },

        {   prevE:'H',      nextE:'0',      insertE:'1-0'       },
        {   prevE:'H',      nextE:'L',      insertE:'H-L'       },
        {   prevE:'H',      nextE:'1',      insertE:'startH'    },
        {   prevE:'H',      nextE:'H',      insertE:'startH'    },
        {   prevE:'H',      nextE:'startL', insertE:'H-L'       },
        {   prevE:'H',      nextE:'shortL', insertE:'H-L'       },
        {   prevE:'H',      nextE:'startH', insertE:'startH'    },
        {   prevE:'H',      nextE:'shortH', insertE:'startH'    },

        {   prevE:'shortL', nextE:'0',      insertE:'startL'    },
        {   prevE:'shortL', nextE:'L',      insertE:'startL'    },
        {   prevE:'shortL', nextE:'1',      insertE:'0-1'       },
        {   prevE:'shortL', nextE:'H',      insertE:'L-H'       },
        {   prevE:'shortL', nextE:'startH', insertE:'L-H'       },
        {   prevE:'shortL', nextE:'shortH', insertE:'L-H'       },
        {   prevE:'shortL', nextE:'startL', insertE:'startL'    },
        {   prevE:'shortL', nextE:'shortL', insertE:'startL'    },

        {   prevE:'startL', nextE:'0',      insertE:'startL'    },
        {   prevE:'startL', nextE:'L',      insertE:'startL'    },
        {   prevE:'startL', nextE:'1',      insertE:'0-1'       },
        {   prevE:'startL', nextE:'H',      insertE:'L-H'       },
        {   prevE:'startL', nextE:'startH', insertE:'L-H'       },
        {   prevE:'startL', nextE:'shortH', insertE:'L-H'       },
        {   prevE:'startL', nextE:'startL', insertE:'startL'    },
        {   prevE:'startL', nextE:'shortL', insertE:'startL'    },

        {   prevE:'shortH', nextE:'0',      insertE:'1-0'       },
        {   prevE:'shortH', nextE:'L',      insertE:'H-L'       },
        {   prevE:'shortH', nextE:'1',      insertE:'startH'    },
        {   prevE:'shortH', nextE:'H',      insertE:'startH'    },
        {   prevE:'shortH', nextE:'startL', insertE:'H-L'       },
        {   prevE:'shortH', nextE:'shortL', insertE:'H-L'       },
        {   prevE:'shortH', nextE:'startH', insertE:'startH'    },
        {   prevE:'shortH', nextE:'shortH', insertE:'startH'    },
        
        {   prevE:'startH', nextE:'0',      insertE:'1-0'       },
        {   prevE:'startH', nextE:'L',      insertE:'H-L'       },
        {   prevE:'startH', nextE:'1',      insertE:'startH'    },
        {   prevE:'startH', nextE:'H',      insertE:'startH'    },
        {   prevE:'startH', nextE:'startL', insertE:'H-L'       },
        {   prevE:'startH', nextE:'shortL', insertE:'H-L'       },
        {   prevE:'startH', nextE:'startH', insertE:'startH'    },
        {   prevE:'startH', nextE:'shortH', insertE:'startH'    },

        {   prevE:'B',      nextE:'B',      insertE:'B' },

        //Extra cases (used only in dummy case so are last)
        {   prevE:'shortM', nextE:'0',      insertE:'startM'    },
        {   prevE:'shortM', nextE:'L',      insertE:'startM'    },
        {   prevE:'shortM', nextE:'1',      insertE:'startM'    },
        {   prevE:'shortM', nextE:'H',      insertE:'startM'    },
        {   prevE:'shortM', nextE:'shortL', insertE:'startM'    },
        {   prevE:'shortM', nextE:'startL', insertE:'startM'    },
        {   prevE:'shortM', nextE:'shortH', insertE:'startM'    },
        {   prevE:'shortM', nextE:'startH', insertE:'startM'    },

        {   prevE:'0',      nextE:'shortM', insertE:'startM'    },
        {   prevE:'L',      nextE:'shortM', insertE:'startM'    },
        {   prevE:'1',      nextE:'shortM', insertE:'startM'    },
        {   prevE:'H',      nextE:'shortM', insertE:'startM'    },
        {   prevE:'shortL', nextE:'shortM', insertE:'startM'    },
        {   prevE:'startL', nextE:'shortM', insertE:'startM'    },
        {   prevE:'shortH', nextE:'shortM', insertE:'startM'    },
        {   prevE:'startH', nextE:'shortM', insertE:'startM'    }


    ];
    /* Begin function declarations: */
    //Updating I2C Data Array from configurations
    /*
    var highLevelI2cArray = [
        {transType:'init'},
        //{transType:'reset'},
        {transType:'start'},
        {transType:'Address',val:0xAA,direction:'W'},
        //{transType:'clockStretch'},
        {transType:'ack'},
        //{transType:'idle'},
        //{transType:'noStop'},
        {transType:'start'},
        {transType:'Address',val:0x55,direction:'R'},
        {transType:'ack'},
        {transType:'WByte',val:0xAA},
        {transType:'ack'},
        {transType:'WByte',val:0xAA},
        {transType:'ack'},
        {transType:'WByte',val:0xAA},
        {transType:'ack'},
        {transType:'WByte',val:0x55},
        {transType:'nack'},
        {transType:'stop'},
    ]
    var i2cOptionValues = {
        sdaNum: i2cOptionElements.sdaNum.val(),
        sclNum: i2cOptionElements.sclNum.val(),
        speed: i2cOptionElements.speed.val(),
        reset: i2cOptionElements.reset.is(':checked'),
        noStop: i2cOptionElements.noStop.is(':checked'),
        clkStretch: i2cOptionElements.clkStretch.is(':checked'),
        i2cOptions: i2cOptionElements.i2cOptions.val(),
        slaveAddress: i2cOptionElements.slaveAddress.val(),
        numTx: -1,
        numRx: -1,
        writeData: []
    }
    */

    var addToArray = function(index,data) {
        highLevelI2cArray[index] = data;
        return index+1;
    };
    var insertClkStretch = function(index) {
        if(i2cOptionValues.clkStretch) {
            //console.log('inserting i2cClkStretch');
            return addToArray(index,{transType:'clockStretch'});
        }
        return index;
    };
    var insertAck = function(index) {
        return addToArray(index,{transType:'ack'});
    };
    var insertNack = function(index) {
        return addToArray(index,{transType:'nack'});
    };
    var insertStop = function(index) {
        var tIndex = addToArray(index,{transType:'stop'});
        return addToArray(tIndex, {transType:'idle'});

    };
    var pState = function(index) {
        //console.log('Index: ',index);
        //console.log('length: ',highLevelI2cArray.length);
        //console.log('State',highLevelI2cArray);
    };

    var updateI2CArray = function() {
        
        //console.log('UpdateGraphs');
        var aIndex = 0;
        highLevelI2cArray = [];
        aIndex = addToArray(aIndex,{transType:'init'});
        pState(aIndex);

        if(i2cOptionValues.reset) {
            //console.log('inserting i2cReset');
            aIndex = addToArray(aIndex,{transType:'reset'});
        }
        
        //Start I2C Transfer
        if(i2cOptionValues.numTx > 0) {
            aIndex = addToArray(aIndex,{transType:'start'});
            pState(aIndex);

            //Send Address Byte & Ack
            aIndex = addToArray(
                aIndex,
                {transType:'Address',val:i2cOptionValues.slaveAddress,direction:'W'}
            );
            aIndex = insertClkStretch(aIndex);
            aIndex = insertAck(aIndex);
        }

        //Send All Data:
        for(var i = 0; i < i2cOptionValues.numTx; i++) {
            aIndex = addToArray(
                aIndex,
                {transType:'WByte',val:i2cOptionValues.writeData[i]}
            );
            aIndex = insertClkStretch(aIndex);
            aIndex = insertAck(aIndex);
        }

        //Handle Restart Condition if data was sent & there is data to send:
        if((i2cOptionValues.numTx > 0) && (i2cOptionValues.numRx > 0)) {
            if(!i2cOptionValues.noStop) {
                //console.log('inserting i2cStop');
                aIndex = insertStop(aIndex);
            }
        }
        //Insert Read Data
        if(i2cOptionValues.numRx > 0) {
            aIndex = addToArray(aIndex,{transType:'start'});
            aIndex = addToArray(
                aIndex,
                {transType:'Address',val:i2cOptionValues.slaveAddress,direction:'R'}
            );
            aIndex = insertClkStretch(aIndex);
            aIndex = insertAck(aIndex);
            //Send All Data:
            for(var i = 0; i < i2cOptionValues.numRx; i++) {
                aIndex = addToArray(
                    aIndex,
                    {transType:'WByte',val:0x00}
                );
                aIndex = insertClkStretch(aIndex);
                if(i < (i2cOptionValues.numRx-1)){
                    aIndex = insertAck(aIndex);
                } else {
                    aIndex = insertNack(aIndex);
                }
            }
        }
        if((i2cOptionValues.numTx > 0) || (i2cOptionValues.numRx > 0)) {
            aIndex = insertStop(aIndex);
        }

        //console.log(highLevelI2cArray)
    };
    var getNumberFromElement = function(element,max) {

        var elementVal = element.val();
        var num = parseInt(element,10);
        if(isNaN(num)) {
            num = parseInt(elementVal,16);
            if(isNaN(num)) {
                num = 0;
                element.val(num.toString());
            } else {
                if(num > max) {
                    num = max;
                    element.val(num.toString(16));
                }
            }
        } else {
            if(num > max) {
                num = max;
                element.val(num.toString());
            }
        }
        return num;
    };
    //Saving Visible array data to config
    var saveVisibleData = function(newData,pastData){
        //console.log('newData',newData.length);

        if(newData != undefined) {
            for(var i = 0; i < newData.length; i++) {
                pastData[i] = getNumberFromElement(jQuery('.i2c .inputForum #i2cWriteDataCell input:eq('+i+')'),255);
            }
        }
    };

    var removeCells = function(cellList) {
        cellList.each(function(index,block) {
            jQuery(block).remove();
        });
    };
    var insertInputCells = function(cellBox, num, pastData) {
        //console.log('inserting input cells',num);
        //console.log('cellBox',cellBox);
        for(var i = 0; i < num; i++) {
            var tVal = 0;
            if(pastData[i] != undefined) {
                tVal = pastData[i];
            }
            cellBox.append('<input type="text" value="'+tVal+'">');

            var newEl = jQuery('.i2c .inputForum #i2cWriteDataCell input:eq('+i+')');
            newEl.change(updateGraphs);
        }
    };
    var insertDisabledCells = function(cellBox, num) {
        for(var i = 0; i < num; i++) {
            cellBox.append('<input type="text" value="xx" disabled>');
        }
    };
    //Save Values
    var updateInputForum = function() {
        //Update Options Result Val:
        var num = 0;
        num += i2cOptionValues.reset << 0;
        num += i2cOptionValues.noStop << 1;
        num += i2cOptionValues.clkStretch << 2;
        i2cOptionElements.i2cOptions.val(num.toString());

        //Update Graph-Title's
        SDAGraphTitleEl.text('SDA/FIO'+i2cOptionValues.sdaNum+': ');
        SCLGraphTitleEl.text('SCL/FIO'+i2cOptionValues.sclNum+': ');

        //Update I2C Data Array
        updateI2CArray();
    };
    //Get Input Forum Values:
    var updateInputForumValues = function() {
        var tVal = 0;
        i2cOptionValues.sdaNum = getNumberFromElement(i2cOptionElements.sdaNum,255);
        i2cOptionValues.sclNum = getNumberFromElement(i2cOptionElements.sclNum,255);
        i2cOptionValues.speed = getNumberFromElement(i2cOptionElements.speed,65536);
        if(i2cOptionElements.reset.is(':checked')) {
            i2cOptionValues.reset = 1;
        } else {
            i2cOptionValues.reset = 0;
        }
        if(i2cOptionElements.noStop.is(':checked')) {
            i2cOptionValues.noStop = 1;
        } else {
            i2cOptionValues.noStop = 0;
        }
        if(i2cOptionElements.clkStretch.is(':checked')) {
            i2cOptionValues.clkStretch = 1;
        } else {
            i2cOptionValues.clkStretch = 0;
        }

        //i2cOptionValues.i2cOptions = i2cOptionElements.i2cOptions.val()
        i2cOptionValues.slaveAddress = getNumberFromElement(i2cOptionElements.slaveAddress,127);

        //Save Write-Data
        saveVisibleData(i2cOptionElements.writeValues,i2cOptionValues.writeData);
        

        //Update the Element list
        tVal = getNumberFromElement(i2cOptionElements.numTx,40);
        if(tVal != i2cOptionValues.numTx) {
            
            removeCells(i2cOptionElements.writeValues);
            insertInputCells(i2cOptionElements.writeCell,tVal,i2cOptionValues.writeData);
            i2cOptionElements.writeValues = jQuery('.i2c .inputForum #i2cWriteDataCell input');
            writeCell = jQuery('.i2c .inputForum #i2cWriteDataCell');
        
        }
        i2cOptionValues.numTx = getNumberFromElement(i2cOptionElements.numTx);

        tVal = getNumberFromElement(i2cOptionElements.numRx,40);
        if(tVal != i2cOptionValues.numRx) {
            removeCells(i2cOptionElements.readValues);
            insertDisabledCells(i2cOptionElements.readCell,tVal);
            i2cOptionElements.readValues = jQuery('.i2c .inputForum #i2cReadDataCell input');
            i2cOptionElements.readCell = jQuery('.i2c .inputForum #i2cReadDataCell');
        }
        i2cOptionValues.numRx = getNumberFromElement(i2cOptionElements.numRx,40);
        
        updateInputForum();
        
    };
    
    var clearGraph = function(graph) {
        graph.each(function( index, val) {
            if(index != 0) {
                jQuery(val).remove();
            }
        });
    };
    var generateBinaryArray = function(len,val) {
        var bData = [];
        for(var i = (len-1); i >= 0; i--) {
            if((val & (1<<i))) {
                bData[bData.length] = '1';
            } else {
                bData[bData.length] = '0';
            }
        }
        return bData;
    };
    var generateGenDataArray = function(i2cDataPacket) {
        var returnArray = [];
        for(var i = 0; i < i2cDataPacket.length; i++) {
            var dType = i2cDataPacket[i].transType;
            var bData;
            if(dType == 'Address') {
                bData = generateBinaryArray(7,i2cDataPacket[i].val);
                var dir = i2cDataPacket[i].direction;
                if((dir =='R')||(dir == 'r')) {
                    bData[bData.length] = 'R';
                } else {
                    bData[bData.length] = 'W';
                }
                returnArray = returnArray.concat(bData);
            } else if (dType == 'WByte') {
                bData = generateBinaryArray(8,i2cDataPacket[i].val);
                returnArray = returnArray.concat(bData);
            } else if (dType == 'RByte') {
                bData = generateBinaryArray(8,i2cDataPacket[i].val);
                returnArray = returnArray.concat(bData);
            } else {
                //console.log('type:',dType);
                returnArray[returnArray.length] = dType;
            }
        }
        if(returnArray.length == 0) {
            console.log('Using Default Raw Array',i2cRawInterpretedDataArray);
            returnArray = i2cRawInterpretedDataArray;

        }
        //console.log('DataReturned',returnArray);
        return returnArray;
    };
    var insertClockPulse = function() {
        sclGraphArray = sclGraphArray.concat(['trans','startH','trans','startL']);  //len: 64
    };
    var populateGraphArrays = function(generalData) {
        for(var i = 0; i < generalData.length; i++) {
            var command = generalData[i];
            if (command == 'init') {
                i2cOptArray = ['startM'];
                sdaGraphArray = ['startH'];
                sclGraphArray = ['startH','startH'];
                addToGraphWidth(32);
            } else if (command == 'reset') {
                var incWidth = 0;
                i2cOptArray = i2cOptArray.concat(       ['M','M-B']);
                i2cOptArray = i2cOptArray.concat(       ['B','B','B','B','startB','i2cRead','i2cResetE','i2cStart','i2cResetE','i2cResetT','startB','B','B','B','B']);
                for(var j = 0; j < 8; j++) {
                    sdaGraphArray = sdaGraphArray.concat(   ['H','H']);
                    insertClockPulse();
                    incWidth += 64;
                }
                i2cOptArray =   i2cOptArray.concat(     ['B-M','M']);
                sdaGraphArray = sdaGraphArray.concat(   ['H']);
                sclGraphArray = sclGraphArray.concat(   ['trans','startH']);
                incWidth += 32;
                addToGraphWidth(incWidth);
            } else if (command == 'start') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','startB','i2cStart','startB','B-M']);    //16+16+32+16+16 = (32+32+32) = 96
                sdaGraphArray = sdaGraphArray.concat(   ['trans','startH','trans','L','startL']);       //16+16+16+32+16 = (32+32+32) = 96
                sclGraphArray = sclGraphArray.concat(   ['trans','startH','trans','L','startL']);       //16+16+16+32+16 = (32+32+32) = 96
                addToGraphWidth(96);
            } else if (command == 'stop') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','startB','i2cStop','startB','B-M']);                 //
                sdaGraphArray = sdaGraphArray.concat(   ['trans','startL','L','trans','startH']);                   //
                sclGraphArray = sclGraphArray.concat(   ['trans','startL','trans','H','startH']);                   //
                addToGraphWidth(96);
            } else if (command == 'noStop') {
                i2cOptArray =   i2cOptArray.concat(     []);            //
                sdaGraphArray = sdaGraphArray.concat(   []);            //
                sclGraphArray = sclGraphArray.concat(   []);            //
                addToGraphWidth(32);
            } else if (command == 'idle') {
                i2cOptArray =   i2cOptArray.concat(     ['M','M']);         //
                sdaGraphArray = sdaGraphArray.concat(   ['trans','startH','H']);            //
                sclGraphArray = sclGraphArray.concat(   ['trans','startH','H']);            //
                addToGraphWidth(64);
            } else if (command == 'dummy') {
                if(dummyCheckBoxVal) {
                    i2cOptArray =   i2cOptArray.concat(     ['shortB','shortB','shortB','shortB']);     //8+8+8+8 = 32
                    sdaGraphArray = sdaGraphArray.concat(   ['shortM','shortM','shortM','shortM']);     //8+8+8+8 = 32
                    sclGraphArray = sclGraphArray.concat(   ['shortM','shortM','shortM','shortM']);     //8+8+8+8 = 32
                    addToGraphWidth(32);
                }
            } else if (command == 'clockStretch') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','shortB','i2cClkStretch','shortB','B-M']);   //16+8+32+8+16  = 80
                sdaGraphArray = sdaGraphArray.concat(   ['trans','L','L']);                                 //16+32+32      = 80
                sclGraphArray = sclGraphArray.concat(   ['trans','L','L']);                                 //16+32+32      = 80
                addToGraphWidth(80);
            } else if (command == 'ack') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','i2cAck','B-M','M','M','startM','shortM']);  //16+32+16+32+32+16+8   = 32+96+16+8 = 128+24 = 152
                sdaGraphArray = sdaGraphArray.concat(   ['trans','L','L','L','startL','trans','shortL']);   //16+32+32+32+16+16+8   = 32+96+16+8 = 128+24 = 152
                sclGraphArray = sclGraphArray.concat(   ['trans','H','H','trans','L','trans','shortL']);    //16+32+32+16+32+16+8   = 32+96+16+8 = 128+24 = 152
                addToGraphWidth(152);                                           
            } else if (command == 'nack') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','i2cNack','B-M','M','M','startM','shortM']); //16+32+16+32+32+16+8   = 32+96+16+8 = 128+24 = 152
                sdaGraphArray = sdaGraphArray.concat(   ['trans','H','H','H','startH','trans','shortH']);   //16+32+32+32+16+16+8   = 32+96+16+8 = 128+24 = 152
                sclGraphArray = sclGraphArray.concat(   ['trans','H','H','trans','L','trans','shortL']);    //16+32+32+16+32+16+8   = 32+96+16+8 = 128+24 = 152
                addToGraphWidth(152);   
            } else if (command == '0') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','0B','B-M']);        //16+32+16 = 64
                sdaGraphArray = sdaGraphArray.concat(   ['trans','0','startL']);    //16+32+16 = 64
                insertClockPulse(); 
                addToGraphWidth(64);    
            } else if (command == '1') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','1B','B-M']);        //16+32+16 = 64
                sdaGraphArray = sdaGraphArray.concat(   ['trans','1','startH']);    //16+32+16 = 64
                insertClockPulse();
                addToGraphWidth(64);
            } else if (command == 'W') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','i2cWrite','B-M']);  //16+32+16 = 64
                sdaGraphArray = sdaGraphArray.concat(   ['trans','0','startL']);    //16+32+16 = 64
                insertClockPulse(); 
                addToGraphWidth(64);    
            } else if (command == 'R') {
                i2cOptArray =   i2cOptArray.concat(     ['M-B','i2cRead','B-M']);   //16+32+16 = 64
                sdaGraphArray = sdaGraphArray.concat(   ['trans','1','startH']);    //16+32+16 = 64
                insertClockPulse();
                addToGraphWidth(64);
            } else {
                console.log('Undefined command type caught, "populateGraphArrays"',command);
            }
        }
    };
    var getTransition = function(prev, next) {
        var retVar = "";
        for(var i = 0; i < decisionTree.length; i++){
            var test = decisionTree[i];
            if((test.prevE == prev)&&(test.nextE == next)) {
                retVar = test.insertE;
            }
        }
        if (retVar == "" ) {
            console.log('weGotProblems, prev: ',prev,', next: ',next);
        }
        return retVar;
    };
    var cleanGraphArrays = function() {
        for(var i = 0; i < i2cOptArray.length; i++) {
            if(i2cOptArray[i] == 'trans') {
                i2cOptArray[i] = getTransition(i2cOptArray[i-1],i2cOptArray[i+1]);
                if(i2cOptArray[i] == "" ) {
                    console.log('weGotProblems, i2c');
                }
            }
        }
        for(var i = 0; i < sdaGraphArray.length; i++) {
            if(sdaGraphArray[i] == 'trans') {
                sdaGraphArray[i] = getTransition(sdaGraphArray[i-1],sdaGraphArray[i+1]);
                if(sdaGraphArray[i] == "" ) {
                    console.log('weGotProblems, sda');
                }
            }
        }
        for(var i = 0; i < sclGraphArray.length; i++) {
            if(sclGraphArray[i] == 'trans') {
                sclGraphArray[i] = getTransition(sclGraphArray[i-1],sclGraphArray[i+1]);
                if(sclGraphArray[i] == "" ) {
                    console.log('weGotProblems, scl');
                }
            }
        }
    };
    var getLIString = function(name) {
        for(var i = 0; i < imgDict.length; i++) {
            val = imgDict[i];
            if(val.key == name) {
                return val.val;
            }
        }
        return '';

    };
    var addToGraphWidth = function(size) {
        timingDiagramGraphWidth += size/widthDivisor;
    };
    var setGraphWidth = function(size) {
        timingDiagramGraphWidth = size;
        graphBody.width(size);
    };
    var updateGraphWidth = function() {
        graphBody.width(timingDiagramGraphWidth);
    };
    var addToGraph = function(graph, data) {
        for(var i = 0; i < data.length; i++) {
            var newVal = getLIString(data[i]);
            graph.append(newVal);
        }
    };
    var clearAllGraphData = function() {
        i2cFunctLI = jQuery('.i2c .timingDiagramGraphSlider #I2CGraph #I2COperation li');
        SDAGraphLI = jQuery('.i2c .timingDiagramGraphSlider #SDAGraph #SDAChannel li');
        SCLGraphLI = jQuery('.i2c .timingDiagramGraphSlider #SCLGraph #SCLChannel li');

        
        clearGraph(i2cFunctLI);
        clearGraph(SDAGraphLI);
        clearGraph(SCLGraphLI);
        
        i2cRawInterpretedDataArray = [];

        setGraphWidth(initialTextWidth);
    };
    var updateGraphs = function() {
        
        updateInputForumValues();
        
        clearAllGraphData();
        //console.log('graphsCleared');
        
        var i2cRawInterpretedDataArray = generateGenDataArray(highLevelI2cArray);
        
        populateGraphArrays(i2cRawInterpretedDataArray);
        
        //console.log('Before Clean, i2c',i2cOptArray);
        //console.log('Before Clean, sda',sdaGraphArray);
        //console.log('Before Clean, scl',sclGraphArray);
        cleanGraphArrays();
        
        //console.log('After Clean, i2c',i2cOptArray);
        //console.log('After Clean, sda',sdaGraphArray);
        //console.log('After Clean, scl',sclGraphArray);
        //console.log('arraysPopulated');

        addToGraph(i2cFunctUL,i2cOptArray);
        addToGraph(SDAGraphUL,sdaGraphArray);
        addToGraph(SCLGraphUL,sclGraphArray);
        
        updateGraphWidth();

        //console.log('graphsUpdated');
    };


    var newStr = "<li class='" + pictureUL[0].className + "'>" + pictureUL[0].innerHTML + "</li";
    //console.log(newStr);
    //
    graphBody.width(timingDiagramGraphWidth);

    //console.log(i2cFunctUL);
    //console.log(SDAGraphUL);
    //console.log(SCLGraphUL);

    //console.log(i2cFunctLI);
    //console.log(SDAGraphLI);
    //console.log(SCLGraphLI);
    /*SDAGraphLI.each(function( index, val) {
        if(index != 0) {
            jQuery(val).remove();
        }
    });*/
    /*SDAGraphUL.append(newStr);
    SDAGraphUL.append(newStr);
    SDAGraphUL.append(newStr);
    SDAGraphUL.append(newStr);
    for(var i = 0; i < 10; i++){
        SDAGraphUL.append(newStr);
    }*/
    //console.log(i2cObj);


    /* Event Listening Functions: */
    var dummyCheckEvent = function() {
        dummyCheckBoxVal = dummyCheckBoxEl.is(':checked');
        updateGraphs();
    };

    /* Linking Event Listeners with elements: */
    dummyCheckBoxEl.click(dummyCheckEvent);

    i2cOptionElements.sdaNum.change(updateGraphs);
    i2cOptionElements.sclNum.change(updateGraphs);
    i2cOptionElements.speed.change(updateGraphs);
    i2cOptionElements.reset.click(updateGraphs);
    i2cOptionElements.noStop.click(updateGraphs);
    i2cOptionElements.clkStretch.click(updateGraphs);
    i2cOptionElements.slaveAddress.change(updateGraphs);
    i2cOptionElements.numTx.change(updateGraphs);
    i2cOptionElements.numRx.change(updateGraphs);

    //Kick off initial update!
    updateGraphs();


});